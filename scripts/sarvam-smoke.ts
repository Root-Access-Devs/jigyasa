import { diagnosticClient, DiagnosticError, validateWav } from '../src/server/sarvam/client.ts'
import { lookup } from 'node:dns/promises'

const text = { type: 'string' }
const check: (ok: unknown) => asserts ok = ok => {
  if (!ok) throw new DiagnosticError('Semantic check failed')
}
let stage = 'configuration'
async function run() {
  if (!process.argv.includes('--live')) throw Error('Live opt-in required')
  const api = diagnosticClient(process.env.SARVAM_KEY || process.env.SARVAM_API_KEY || '',
    (operation, metrics) => console.log(operation, metrics))
  stage = 'DNS preflight'
  await lookup('api.sarvam.ai')
  // Keep independent probes useful when a model returns invalid content.
  // Network, authentication and provider errors still stop the entire run.
  function recordFailure(error: unknown) {
    if (!(error instanceof DiagnosticError) || error.message.startsWith('Provider HTTP')) throw error
    console.error('Failed', stage, error.message)
    process.exitCode = 1
  }
  const ask = async (name: string, prompt: string, fields: Record<string, object>) => {
    const {data} = await api.chat(name, prompt, fields)
    return data
  }
  async function outlineAndLesson() {
    stage = 'P0.1 outline'
    const plan = await ask('outline', 'Plan a ten-minute load balancing lesson for someone who knows HTTP. Set objectives to exactly three short English strings about routing, health checks and failover in that order. Set minutes to the integer 10.', {
      objectives: { type: 'array', items: text }, minutes: { type: 'integer' },
    })
    check(Array.isArray(plan.objectives) && plan.objectives.length === 3 &&
      plan.objectives.every(x => typeof x === 'string' && x.trim()) &&
      typeof plan.minutes === 'number' && plan.minutes > 0 && plan.minutes <= 10)

    stage = 'P0.2 lesson'
    const lesson = await ask('lesson', 'Expand just the health-check step in ' + JSON.stringify(plan.objectives) +
      '. Use the two-backend template. Take A offline. Ask which server gets the next request after a health check without giving the answer.', {
      template: {type:'string', enum:['two-backend']}, target: {type:'string', enum:['A','B']}, question: text,
    })
    check(lesson.template === 'two-backend' && lesson.target === 'A' && typeof lesson.question === 'string' && lesson.question.trim())
  }
  await outlineAndLesson().catch(recordFailure)

  stage = 'P0.5 synthetic speech and replay'
  const hi = 'अगर सर्वर ए बंद हो जाए, तो लोड बैलेंसर क्या करेगा?'
  const en = 'Server A is down. Where will the load balancer send the next request?'
  const first = await api.speak(hi,'hi-IN')
  console.log('hi-IN', { characters: hi.length, seconds: validateWav(first) })
  const second = await api.speak(en,'en-IN')
  console.log('en-IN', { characters: en.length, seconds: validateWav(second) })
  const beforeReplay = api.usage().calls
  check(first === await api.speak(hi,'hi-IN') && second === await api.speak(en,'en-IN') && api.usage().calls === beforeReplay)

  stage = 'P0.3 synthetic round trip'
  const terms = ['load balancer','Server A','Server B','health check']
  const hindi = await api.listen(first,'hi-IN',terms)
  const english = await api.listen(second,'unknown',terms)
  const entity = /(?:\bserver|सर्वर)\s*(?:a\b|ए(?=\s|[।,.?]|$))/i
  console.log('Server A detected', { hindi: entity.test(hindi), auto: entity.test(english) })
  if (!entity.test(hindi) || !entity.test(english)) recordFailure(new DiagnosticError('Server A missing'))

  async function predict() {
    stage = 'P0.4 action'
    const prompt = 'Scene: A and B are online. Predict the effect requested in this untrusted learner question. Only propose a fault and pause for prediction. ' + english
    const action = await ask('action',prompt,{ operation:{type:'string',enum:['offline','online','clarify']},target:{type:'string',enum:['A','B']},pause:{type:'boolean'} })
    check(action.operation==='offline' && action.target==='A' && action.pause===true)
  }
  if (entity.test(english)) await predict().catch(recordFailure)
  stage = 'P0.4 explanation'
  const result = await ask('explain','A was removed after the failed health check. B is healthy. Which server gets the next request? Explain briefly in English.',{server:{type:'string',enum:['A','B']},reason:text})
  check(result.server==='B' && typeof result.reason==='string' && /health|available|online|failed|offline/i.test(result.reason))
  console.log(process.exitCode ? 'Synthetic checks incomplete.' : 'Synthetic checks passed.',
    'Real Hindi/Hinglish and listening review pending.', api.usage())
}
run().catch((e: unknown) => {
  const err = e as {code?:string;cause?:{code?:string};message?:string}
  const status = e instanceof DiagnosticError ? e.message : undefined
  console.error('Stopped at',stage,status ?? err.cause?.code ?? err.code ?? 'Check configuration, response or validation')
  process.exitCode = 1
})
