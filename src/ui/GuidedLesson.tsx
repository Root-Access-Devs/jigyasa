'use client'

import { useReducer } from 'react'
import type { Lesson } from '../learning/contract'
import { player, start } from '../learning/player'
import { Network } from './Network'

export function GuidedLesson({lesson}: {lesson: Lesson}) {
  const [{scene, phase, choice}, dispatch] = useReducer(player, undefined, start)
  const prediction = lesson.prediction
  const step = {explore: 1, predict: 2, result: 3}[phase]
  const total = scene.counts.A + scene.counts.B
  const outcome = choice === prediction.correct ? 'You got it.' : 'Let’s trace that.'
  return <>
    <header><div className="wrap bar">
      <div className="brand"><span aria-hidden="true">✳</span> Jigyasa</div>
      <span>Guided lesson</span>
    </div></header>
    <main className="wrap">
      <div className="eyebrow">{lesson.course} <span> / </span> 01</div>
      <h1>{lesson.title}</h1>
      <p className="goal">{lesson.goal}</p>
      <div className="workspace">
        <section aria-label="Request simulator" className="board">
          <div className="toolbar"><strong>Round robin</strong>
            <button className="reset" onClick={()=>dispatch({type:'reset'})}>↺ Reset</button>
          </div>
          <Network lesson={lesson} scene={scene}/>
          <div role="status" className="trace">
            <span aria-hidden="true">›</span>
            {phase==='predict' ? 'Server A is offline. Health check pending.' :
              scene.last ? 'Request '+total+' → Server '+scene.last : 'Waiting for your first request'}
          </div>
        </section>
        <section className="guide" aria-label="Your task">
          <div className="step">Step {step} of 3 <progress value={step} max={3}/></div>
          <h2 aria-live="polite">{phase==='explore' ? 'Follow a request' : phase==='predict' ? 'Make a prediction' : outcome}</h2>
          {phase==='explore' ? <>
            <p>A load balancer takes turns sending traffic to healthy servers. Send two requests and watch the counters.</p>
            <div className="actions">
              <button className={total<2?'primary':''} onClick={()=>dispatch({type:'send'})}>Send request →</button>
              <button className={total>=2?'primary':''} onClick={()=>dispatch({type:'fail'})}>Take Server A offline</button>
            </div>
          </> : phase==='predict' ? <>
            <fieldset><legend>{prediction.question}</legend>
              {prediction.options.map(o=><label key={o.id}>
                <input type="radio" name="server" checked={choice===o.id} onChange={()=>dispatch({type:'select',choice:o.id})}/>{o.label}
              </label>)}
            </fieldset>
            <button className="primary" disabled={!choice} onClick={()=>dispatch({type:'submit'})}>Check prediction</button>
          </> : <>
            <p>{prediction.explanation}</p>
            <button className="primary" onClick={()=>dispatch({type:'reset'})}>Try again</button>
          </>}
        </section>
      </div>
    </main>
  </>
}
