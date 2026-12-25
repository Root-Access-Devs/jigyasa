import { z } from 'zod'

const target = z.enum(['A', 'B'])
const answer = z.enum(['A', 'B', 'none'])
const nodeId = z.enum(['client', 'lb', 'A', 'B'])
const label = z.string().trim().min(1).max(256)

const twoBackend = z.strictObject({
  template: z.literal('two-backend'),
  nodes: z.array(z.strictObject({
    id: nodeId, kind: z.enum(['client','balancer','server']), label,
  })).length(4),
  edges: z.array(z.tuple([nodeId, nodeId])).length(3),
}).refine(scene => {
  const roles = {client: 'client', lb: 'balancer', A: 'server', B: 'server'}
  const links = scene.edges.map(pair => pair.join('>'))
  return new Set(scene.nodes.map(n => n.id)).size === 4 &&
    scene.nodes.every(n => roles[n.id] === n.kind) &&
    ['client>lb','lb>A','lb>B'].every(link => links.includes(link))
}, 'Invalid two-backend topology')

export const lessonSchema = z.strictObject({
  id: label, revision: z.number().int().positive(), title: label, course: label, goal: label,
  terms: z.array(z.string().trim().min(1).max(64)).max(50),
  scene: twoBackend,
  prediction: z.strictObject({
    id: label, question: label, options: z.array(z.strictObject({ id: answer, label })).length(3),
    correct: answer, explanation: label,
  }).refine(p => new Set(p.options.map(o => o.id)).size === 3 &&
    new Set(p.options.map(o => o.label)).size === 3, 'Answer choices must be unique'),
})

export const actionSchema = z.strictObject({
  sceneRevision: z.number().int().nonnegative(), type: z.literal('setAvailability'),
  target, online: z.boolean(),
})
export const unavailable = { kind: 'unavailable', fallback: 'guided' } as const
export type Lesson = z.infer<typeof lessonSchema>
export type Server = z.infer<typeof target>
export type Answer = z.infer<typeof answer>
