'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Atom, Sigma, Orbit, ArrowRight, ChevronDown, Clock3, Globe, Network, Play, RotateCcw } from 'lucide-react'
import { APP_ROUTES } from '../../learning/contracts/registry'
import { cn } from '../cn'

const storageKey = 'jigyasa.goal.v1'
const allowedLanguages = new Set(['English', 'Hindi'])
const allowedTimes = new Set(['10', '20', '30', '45', '60'])

export function Goal() {
  const [message, setMessage] = useState('')
  const [goal, setGoal] = useState({ topic: '', language: 'English', time: '20' })
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
      if (
        typeof saved?.topic === 'string' &&
        typeof saved?.language === 'string' &&
        typeof saved?.time === 'string' &&
        allowedLanguages.has(saved.language) &&
        allowedTimes.has(saved.time)
      ) {
        setGoal({ topic: saved.topic, language: saved.language, time: saved.time })
      }
    } catch {
      setMessage('Saved goal unavailable. You can still explore lessons.')
    }
  }, [])
  return <section id="goal">
    <div className="goal-heading">
      <div>
        <h1>What do you want to learn?</h1>
        <p>Save a learning goal on this device or try a guided lesson.</p>
      </div>
      <div className="study-cards" aria-hidden="true">
        <span><Sigma /></span><span><Orbit /></span><span><Atom /></span>
      </div>
    </div>
    <form className="composer" onChange={() => setMessage('')} onSubmit={event => {
      event.preventDefault()
      if (!goal.topic.trim()) return setMessage('Enter a topic or skill.')
      try {
        localStorage.setItem(storageKey, JSON.stringify(goal))
        setMessage('Goal saved on this device.')
      } catch {
        setMessage('Unable to save on this device. Your draft is still here.')
      }
    }}>
      <textarea aria-label="Learning goal" placeholder="Describe a skill or topic, like how cameras work…" required
        value={goal.topic} onChange={e => setGoal({ ...goal, topic: e.target.value })} />
      <div className="options">
        <label><Globe aria-hidden="true" /><select aria-label="Preferred language" value={goal.language}
          onChange={e => setGoal({ ...goal, language: e.target.value })}>
          <option>English</option><option>Hindi</option>
        </select><ChevronDown aria-hidden="true" /></label>
        <label><Clock3 aria-hidden="true" /><select aria-label="Study time" value={goal.time}
          onChange={e => setGoal({ ...goal, time: e.target.value })}>
          {[10, 20, 30, 45, 60].map(time => <option key={time} value={time}>{time} min</option>)}
        </select><ChevronDown aria-hidden="true" /></label>
        <button>Save goal <ArrowRight aria-hidden="true" /></button>
      </div>
      <div role="status" className="text-sm text-ink-muted empty:hidden mt-3">{message}</div>
    </form>
  </section>
}

const subjects = ['Physics', 'Maths', 'Computing'] as const

export function Lab() {
  const [subject, choose] = useState<typeof subjects[number]>('Physics')
  const [speed, setSpeed] = useState(5)
  const [running, setRunning] = useState(false)
  const [parts, setParts] = useState(4)
  return <section aria-label="Visual Lab" id="lab">
    <div className="lab-head"><h2>Visual Lab</h2>
    <div className="subjects">{subjects.map(name =>
      <button key={name} aria-pressed={subject === name} onClick={() => { setRunning(false); choose(name) }}>{name}</button>
    )}</div></div>
    <div className={cn('experiment', subject === 'Maths' && 'maths')}>
      {subject === 'Physics' && <>
        <div>
          <h3>How far will the car go in 3 seconds?</h3>
          <label>Speed <strong>{speed} m/s</strong>
            <input type="range" min="0" max="10" value={speed} onChange={e => { setRunning(false); setSpeed(+e.target.value) }} />
          </label>
          <button className="run" disabled={!speed} onClick={() => setRunning(!running)}>
            {running ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {running ? 'Reset' : 'Run experiment'}
          </button>
        </div>
        <div className={cn('track', running && 'running')}>
          <div className="road" aria-hidden="true">
            {[0, 1, 2].map(second => <i key={second} className="trail"
              style={{ left: (second * speed / 30) * 100 + '%' }} />)}
            <div className="vehicle" onAnimationEnd={() => setRunning(false)} style={{ left: speed * 10 + '%' }}>
              <i /><i />
            </div>
            {[0, 10, 20, 30].map(m => <span key={m}>{m} m</span>)}
          </div>
          <output>{speed} m/s × 3 s = <b>{speed * 3} m</b></output>
        </div>
      </>}
      {subject === 'Maths' && <>
        <div><h3>How many pieces make half?</h3>
          <label>Equal pieces <strong>{parts}</strong>
            <input type="range" min="2" max="12" step="2" value={parts} onChange={e => setParts(+e.target.value)} />
          </label>
        </div>
        <div><div className="strip">{Array.from({ length: parts }, (_, i) =>
          <span key={i} className={i < parts / 2 ? 'bg-accent' : 'bg-white'} />)}</div>
          <output>1/2 = {parts / 2}/{parts}</output></div>
      </>}
      {subject === 'Computing' && <>
        <div>
          <h3>What if a server fails?</h3>
          <p className="text-on-canvas-muted">Send requests and predict where traffic goes after a health check.</p>
          <Link href={APP_ROUTES.lesson('lb-health')} className="run mt-3 inline-flex min-h-11 items-center">
            Open interactive simulator <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <Network size={86} className="mx-auto text-signal" aria-hidden="true" />
      </>}
    </div>
  </section>
}
