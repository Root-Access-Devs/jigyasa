// Node-only transport for the opt-in diagnostic. Never expose this as a browser proxy.
type Endpoint = 'v2/chat/completions' | 'speech-to-text' | 'text-to-speech'
type Meter = (operation: string, units:
  | { ms: number; reserved: number; status: number }
  | { input?: number; output?: number; truncated: boolean; characters: number }
) => void

export class DiagnosticError extends Error {}

export function diagnosticClient(key: string, report: Meter, transport = fetch) {
  if (!key.trim()) throw Error('Missing server key')
  let calls = 0
  let reserved = 0
  const audio = new Map<string, Buffer>()

  async function post(endpoint: Endpoint, body: object, reserve: number) {
    if (calls >= 8 || reserved + reserve > 5) throw Error('Diagnostic budget reached')
    calls++
    reserved += reserve
    const start = Date.now()
    const multipart = body instanceof FormData
    const response = await transport('https://api.sarvam.ai/' + endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30_000),
      headers: { 'api-subscription-key': key, ...(multipart ? {} : { 'content-type': 'application/json' }) },
      body: multipart ? body : JSON.stringify(body),
    })
    report(endpoint, { status: response.status, ms: Date.now() - start, reserved })
    if (!response.ok) throw new DiagnosticError('Provider HTTP ' + response.status)
    try {
      return await response.json()
    } catch {
      throw new DiagnosticError('Invalid provider JSON envelope')
    }
  }

  return {
    usage: () => ({ calls, reserved }),
    async chat(name: string, prompt: string, fields: Record<string, object>) {
      const schema = { type: 'object', properties: fields, required: Object.keys(fields), additionalProperties: false }
      const body = {
        model: 'sarvam-105b', reasoning_effort: null, max_tokens: 450,
        messages: [
          { role: 'system', content: 'Return one JSON object only. No prose or Markdown. Required fields: ' + JSON.stringify(fields) },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_schema', json_schema: { name, strict: true, schema } },
      }
      // 8 KB input ceiling plus provider framing and 450 output tokens, at published rates.
      if (Buffer.byteLength(JSON.stringify(body)) > 8000) throw Error('Prompt too large')
      const reply = await post('v2/chat/completions', body, 0.2)
      const choice = reply?.choices?.[0]
      const content = choice?.message?.content
      const input = reply?.usage?.prompt_tokens
      const output = reply?.usage?.completion_tokens
      report(name, {
        input: Number.isSafeInteger(input) ? input : undefined,
        output: Number.isSafeInteger(output) ? output : undefined,
        truncated: choice?.finish_reason === 'length',
        characters: typeof content === 'string' ? content.length : 0,
      })
      if (choice?.finish_reason === 'length') throw new DiagnosticError('Chat response truncated')
      if (typeof content !== 'string' || !content.trim()) throw new DiagnosticError('Missing chat content')
      let result: unknown
      try {
        result = JSON.parse(content)
      } catch {
        throw new DiagnosticError(content.trim().startsWith('```') ? 'Markdown instead of JSON' : 'Invalid chat JSON')
      }
      if (!result || typeof result !== 'object' || Array.isArray(result) ||
          Object.keys(result).length !== Object.keys(fields).length ||
          !Object.keys(fields).every(k => Object.hasOwn(result, k))) throw new DiagnosticError('Unexpected result fields')
      return { data: result as Record<string, unknown>, input, output }
    },
    async speak(text: string, language_code: 'hi-IN' | 'en-IN') {
      if (!text || text.length > 200) throw Error('Script outside diagnostic limit')
      const request = { model: 'bulbul:v4-flash', speaker: 'simran_en_customer', text, language_code, output_audio_codec: 'wav' }
      const id = JSON.stringify(request)
      const cached = audio.get(id)
      if (cached) return cached
      const reply = await post('text-to-speech', request, 0.5)
      if (typeof reply?.audios?.[0] !== 'string') throw new DiagnosticError('Missing speech audio')
      const clip = Buffer.from(reply.audios[0], 'base64')
      validateWav(clip)
      audio.set(id, clip)
      return clip
    },
    async listen(clip: Buffer, language: 'hi-IN' | 'unknown', terms: string[]) {
      validateWav(clip)
      const unique = [...new Set(terms.map(term => term.trim()))]
      if (unique.length > 50 || unique.some(t => !t || t.length > 64)) throw Error('Invalid keyterms')
      const form = new FormData()
      form.set('model', 'saaras:v4')
      form.set('language_code', language)
      form.set('mode', 'codemix')
      form.set('keyterms', JSON.stringify(unique))
      form.set('file', new Blob([new Uint8Array(clip)], { type: 'audio/wav' }), 'sample.wav')
      const reply = await post('speech-to-text', form, 0.5)
      if (typeof reply?.transcript !== 'string' || !reply.transcript.trim()) throw new DiagnosticError('Empty transcript')
      return reply.transcript as string
    },
  }
}

export function validateWav(b: Buffer) {
  if (b.length < 44 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE')
    throw new DiagnosticError('Expected WAV')
  let rate = 0
  for (let i = 12; i + 8 <= b.length;) {
    const chunk = b.toString('ascii', i, i + 4)
    const size = b.readUInt32LE(i + 4)
    i += 8
    if (i + size > b.length) break
    if (chunk === 'fmt ' && size >= 16 && b.readUInt16LE(i) === 1) {
      const bytes = b.readUInt16LE(i+2) * b.readUInt16LE(i+14) / 8
      rate = b.readUInt32LE(i+4) * bytes
    }
    if (chunk === 'data' && size > 0 && rate > 0 && size / rate <= 15) return size / rate
    i += size + size % 2
  }
  throw new DiagnosticError('Expected PCM WAV up to 15 seconds')
}
