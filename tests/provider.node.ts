import test from 'node:test'
import assert from 'node:assert/strict'
import { diagnosticClient, validateWav } from '../src/server/sarvam/client.ts'

function pcm(seconds=1) {
  const bytes = seconds * 16000 * 2
  const wav = Buffer.alloc(44+bytes)
  wav.write('RIFF')
  wav.writeUInt32LE(36+bytes,4)
  wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16)
  wav.writeUInt16LE(1,20)
  wav.writeUInt16LE(1,22)
  wav.writeUInt32LE(16000,24)
  wav.writeUInt32LE(32000,28)
  wav.writeUInt16LE(2,32)
  wav.writeUInt16LE(16,34)
  wav.write('data',36)
  wav.writeUInt32LE(bytes,40)
  return wav
}

test('same language replay never dispatches, different locale does',async()=>{
  let calls=0
  const api=diagnosticClient('synthetic',()=>{},async()=>{
    calls++
    return Response.json({audios:[pcm().toString('base64')]})
  })
  const clip=await api.speak('A','hi-IN')
  assert.equal(await api.speak('A','hi-IN'),clip)
  await api.speak('A','en-IN')
  assert.equal(calls,2)
})

test('transcription uses one JSON-encoded keyterms field, deduplicated',async()=>{
  const api=diagnosticClient('synthetic',()=>{},async(url,options)=>{
    assert.equal(url,'https://api.sarvam.ai/speech-to-text')
    const form=options?.body
    assert.ok(form instanceof FormData)
    assert.equal(form.get('model'),'saaras:v4')
    assert.equal(form.get('language_code'),'unknown')
    assert.deepEqual(form.getAll('keyterms'),['["Server A","load balancer"]'])
    return Response.json({transcript:'Server A'})
  })
  assert.equal(await api.listen(pcm(),'unknown',['Server A','Server A','load balancer']),'Server A')
})

test('invalid audio, terms or missing key fail before dispatch',async()=>{
  assert.throws(()=>diagnosticClient('',()=>{}))
  const api=diagnosticClient('synthetic',()=>{},async()=>{throw Error('unexpected request')})
  assert.throws(()=>validateWav(pcm(16)))
  assert.equal(validateWav(pcm(1.5)),1.5)
  assert.throws(()=>validateWav(Buffer.alloc(1)))
  await assert.rejects(api.listen(pcm(),'hi-IN',['A'.repeat(65)]),/keyterms/)
  await assert.rejects(api.speak('x'.repeat(201),'en-IN'),/limit/)
  assert.equal(api.usage().calls,0)
})

test('strict structured output rejects unexpected fields',async()=>{
  const api=diagnosticClient('synthetic',()=>{},async(_,options)=>{
    const req=JSON.parse(String(options?.body))
    assert.equal(req.response_format.json_schema.strict,true)
    return Response.json({choices:[{message:{content:'{"text":"ok","unsafe":true}'}}]})
  })
  await assert.rejects(api.chat('test','goal',{text:{type:'string'}}),/Unexpected/)
})

test('reports usage even on malformed chat output, without leaking text',async()=>{
  for (const [content, finish, reason] of [
    ['private text','stop',/Invalid chat JSON/],
    ['','length',/truncated/],
    ['','stop',/Missing chat content/],
  ] as const) {
    const metrics: unknown[]=[]
    const api=diagnosticClient('synthetic',(_,units)=>metrics.push(units),async()=>Response.json({
      choices:[{message:{content},finish_reason:finish}],usage:{prompt_tokens:52,completion_tokens:9},
    }))
    await assert.rejects(api.chat('test','goal',{text:{type:'string'}}),reason)
    assert.deepEqual(metrics[1],{input:52,output:9,truncated:finish==='length',characters:content.length})
    assert.equal(api.usage().calls,1)
  }
})

test('a 429 is not retried and the ninth request is refused',async()=>{
  const api=diagnosticClient('synthetic',()=>{},async()=>new Response('private error',{status:429}))
  for(let i=0;i<8;i++) await assert.rejects(api.speak('test','hi-IN'),/^Error: Provider HTTP 429$/)
  await assert.rejects(api.speak('test','hi-IN'),/budget/)
  assert.deepEqual(api.usage(),{calls:8,reserved:4})
})
