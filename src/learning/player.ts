import { applyAction, checkHealth, initial, send } from './simulation.ts'
import type { Answer } from './contract.ts'

export const start = () => ({
  scene: initial(),
  phase: 'explore' as 'explore' | 'predict' | 'result',
  choice: null as Answer | null,
})
type Event = {type:'send'|'fail'|'submit'|'reset'} | {type:'select'; choice: Answer}

export function player(s: ReturnType<typeof start>, event: Event): ReturnType<typeof start> {
  if (event.type === 'reset') return start()
  if (s.phase === 'explore') {
    if (event.type === 'send') return {...s, scene:send(s.scene)}
    if (event.type === 'fail') return {
      ...s, phase:'predict', scene:applyAction(s.scene, {
        sceneRevision:s.scene.revision, type:'setAvailability', target:'A', online:false,
      }),
    }
  }
  if (s.phase === 'predict') {
    if (event.type === 'select') return {...s, choice:event.choice}
    if (event.type === 'submit' && s.choice)
      return {...s, phase:'result', scene:send(checkHealth(s.scene))}
  }
  return s
}
