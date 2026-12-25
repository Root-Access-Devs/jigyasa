import { actionSchema, type Server } from './contract.ts'

const servers = ['A','B'] as const
export function initial() {
  return {
    revision: 0, cursor: 0, online: { A: true, B: true }, eligible: { A: true, B: true },
    counts: { A: 0, B: 0 }, last: null as Server | null, failed: false,
  }
}
export type Scene = ReturnType<typeof initial>

export function applyAction(s: Scene, input: unknown): Scene {
  const action = actionSchema.safeParse(input)
  if (!action.success || action.data.sceneRevision !== s.revision) return s
  const {target, online} = action.data
  if (s.online[target] === online) return s
  return { ...s, online: {...s.online, [target]: online}, revision: s.revision + 1, last: null, failed: false }
}

export function checkHealth(s: Scene): Scene {
  return { ...s, eligible: {...s.online}, last: null, failed: false, revision: s.revision + 1 }
}

export function send(s: Scene): Scene {
  const next = [s.cursor, 1 - s.cursor].find(i => s.eligible[servers[i]])
  const last = next === undefined ? null : servers[next]
  const failed = last === null || !s.online[last]
  const counts = last && !failed ? {...s.counts, [last]: s.counts[last] + 1} : s.counts
  return { ...s, revision: s.revision + 1, cursor: next === undefined ? s.cursor : 1-next, last, failed, counts }
}
