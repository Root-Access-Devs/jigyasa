import { test } from 'vitest'
import assert from 'node:assert/strict'
import course from '../src/content/failover.json' with {type:'json'}
import { lessonSchema } from '../src/learning/contract.ts'
import { applyAction, checkHealth, initial, send } from '../src/learning/simulation.ts'
import { player, start } from '../src/learning/player.ts'

test('the lesson is valid and has a grade matching the simulated path',()=>{
  const {prediction} = lessonSchema.parse(course)
  let s = player(start(),{type:'fail'})
  s = player(s,{type:'select',choice:prediction.correct})
  s = player(s,{type:'submit'})
  assert.equal(s.scene.last,prediction.correct)
  assert.equal(s.scene.counts.B,1)
  assert.equal(player(s,{type:'submit'}),s)
  assert.deepEqual(player(s,{type:'reset'}),start())
})

test('bad topology, duplicate choices and executable fields fail validation',()=>{
  const bad = structuredClone(course)
  bad.scene.edges[1]=bad.scene.edges[2]
  assert.equal(lessonSchema.safeParse(bad).success,false)
  const dup=structuredClone(course)
  dup.prediction.options[1]=dup.prediction.options[0]
  assert.equal(lessonSchema.safeParse(dup).success,false)
  assert.equal(lessonSchema.safeParse({...course,script:'ignored'}).success,false)
})

test('A then B, offline before detection, failover, total outage, restore',()=>{
  const a=send(initial())
  const b=send(a)
  assert.equal(a.last,'A')
  assert.equal(b.last,'B')
  const offline=applyAction(b,{sceneRevision:2,type:'setAvailability',target:'A',online:false})
  const missed=send(offline)
  assert.equal(missed.failed,true)
  assert.deepEqual(missed.counts,{A:1,B:1})
  const onlyB=send(checkHealth(missed))
  assert.equal(onlyB.last,'B')
  const none=checkHealth(applyAction(onlyB,{sceneRevision:onlyB.revision,type:'setAvailability',target:'B',online:false}))
  assert.equal(send(none).last,null)
  const restored=applyAction(none,{sceneRevision:none.revision,type:'setAvailability',target:'A',online:true})
  assert.equal(send(checkHealth(restored)).last,'A')
})

test('stale and invalid actions never change state',()=>{
  const s=send(initial())
  const cmd={sceneRevision:0,type:'setAvailability',target:'A',online:false}
  assert.equal(applyAction(s,cmd),s)
  assert.equal(applyAction(s,{...cmd,sceneRevision:1,target:'C'}),s)
  assert.equal(applyAction(s,{...cmd,sceneRevision:1,type:'script'}),s)
})

test('prediction pauses the scene until an explicit answer',()=>{
  const s=player(start(),{type:'fail'})
  assert.equal(player(s,{type:'submit'}),s)
  assert.equal(player(s,{type:'send'}),s)
  assert.equal(s.scene.eligible.A,true)
  assert.equal(s.scene.online.A,false)
})
