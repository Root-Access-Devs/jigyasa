import type { Lesson } from '../learning/contract'
import type { Scene } from '../learning/simulation'

const icons = {
  client: <path d="M4 5h24v17H4z M16 22v5m-7 0h14M5 10h22"/>,
  balancer: <path d="M3 16h10q3 0 3-3V8q0-2 3-2h9m-5-4 5 4-5 4M10 16h3q3 0 3 3v5q0 2 3 2h9m-5-4 5 4-5 4"/>,
  server: <path d="M4 5h24v9H4zm0 13h24v9H4zM9 9h1m-1 13h1m9-13h4m-4 13h4"/>,
}

export function Network({lesson,scene}: {lesson: Lesson; scene: Scene}) {
  return <div className="network" role="group" aria-label="Client to load balancer to servers A and B">
    <svg aria-hidden="true" className="links" viewBox="0 0 100 100" preserveAspectRatio="none">
      {lesson.scene.edges.map(([from,to]) => {
        const active = scene.last !== null && (to === 'lb' || scene.last === to)
        const y = to === 'A' ? 25 : 75
        return <path key={from+to} className={active ? 'active' : ''} vectorEffect="non-scaling-stroke"
          d={from === 'client' ? 'M14 50H46' : 'M46 50H60Q64 50 64 '+ (y===25?44:56)+'V'+(y===25?31:69)+'Q64 '+y+' 68 '+y+'H85'}/>
      })}
    </svg>
    {lesson.scene.nodes.map(({id,kind,label}) => {
      const backend = id==='A' || id==='B'
      const offline = backend && !scene.online[id]
      return <div key={id} data-node={id} className={'node '+(offline?'down':scene.last===id?'hit':'')}>
        <svg viewBox="0 0 32 32" aria-hidden="true">{icons[kind]}</svg>
        <div className="node-caption">
          <strong>{label}</strong>
          {backend && <small>{offline ? 'Offline' : 'Healthy'} · {scene.counts[id]} served</small>}
        </div>
      </div>
    })}
  </div>
}
