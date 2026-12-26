import { describe, expect, test } from 'vitest'
import {
  ActionResultSchema,
  formatEngineMessage,
  GraphSceneSchema,
  RepairRubricResultSchema,
} from '../src/learning/contracts/index.ts'
import {
  bilingualFailoverLessonFixture,
  invalidWrongKeyLessonFixture,
} from '../src/fixtures/index.ts'
import {
  applyCanvasIntent,
  createGraphScene,
  describeGraphScene,
} from '../src/learning/simulation.ts'
import {
  applyCanvasIntentWithScoring,
  gradeDraw,
  gradePrediction,
  networkFailoverActivity,
} from '../src/learning/grading.ts'
import { detectAnswerLeak, validateLessonSemantic } from '../src/learning/validator.ts'
import {
  createLessonPlayerState,
  reduceLessonPlayer,
} from '../src/learning/player.ts'

describe('#4 deterministic 4-node graph simulation engine', () => {
  test('Learn routing: A -> B, offline failure before health check, failover after check, outage, restore & cursor preservation', () => {
    let scene = createGraphScene('learn')
    expect(GraphSceneSchema.parse(scene).revision).toBe(0)

    // 1. Send two requests: A then B
    const r1 = applyCanvasIntent(scene, { type: 'sendRequest', sceneRevision: scene.revision })
    expect(ActionResultSchema.parse(r1).ok).toBe(true)
    if (!r1.ok) throw new Error('expected ok')
    expect(r1.scene.lastRoutedTo).toBe('A')
    expect(r1.scene.counts).toEqual({ A: 1, B: 0 })
    expect(r1.trace.messageKey).toBe('trace.routed')
    scene = r1.scene

    const r2 = applyCanvasIntent(scene, { type: 'sendRequest', sceneRevision: scene.revision })
    if (!r2.ok) throw new Error('expected ok')
    expect(r2.scene.lastRoutedTo).toBe('B')
    expect(r2.scene.counts).toEqual({ A: 1, B: 1 })
    expect(r2.scene.cursor).toBe(0) // back to A
    scene = r2.scene

    // 2. Take A offline: physical availability changes, eligible remains true until health check
    const downA = applyCanvasIntent(scene, {
      type: 'setAvailability',
      sceneRevision: scene.revision,
      target: 'A',
      online: false,
    })
    if (!downA.ok) throw new Error('expected ok')
    expect(downA.scene.online.A).toBe(false)
    expect(downA.scene.eligible.A).toBe(true)
    expect(downA.trace.messageKey).toBe('trace.server_offline_pending_check')
    scene = downA.scene

    // 3. Send BEFORE health check -> routes to A and FAILS without incrementing count
    const preCheck = applyCanvasIntent(scene, { type: 'sendRequest', sceneRevision: scene.revision })
    if (!preCheck.ok) throw new Error('expected ok')
    expect(preCheck.scene.lastRoutedTo).toBe('A')
    expect(preCheck.scene.lastRequestFailed).toBe(true)
    expect(preCheck.scene.counts).toEqual({ A: 1, B: 1 })
    expect(preCheck.trace.messageKey).toBe('trace.failed_before_check')
    expect(preCheck.scene.cursor).toBe(1) // cursor flipped to B
    scene = preCheck.scene

    // 4. Health check preserves cursor and removes A from eligible pool
    const checked = applyCanvasIntent(scene, { type: 'checkHealth', sceneRevision: scene.revision })
    if (!checked.ok) throw new Error('expected ok')
    expect(checked.scene.eligible).toEqual({ A: false, B: true })
    expect(checked.scene.cursor).toBe(1)
    scene = checked.scene

    // 5. Post-check request succeeds on B
    const postCheck = applyCanvasIntent(scene, { type: 'sendRequest', sceneRevision: scene.revision })
    if (!postCheck.ok) throw new Error('expected ok')
    expect(postCheck.scene.lastRoutedTo).toBe('B')
    expect(postCheck.scene.lastRequestFailed).toBe(false)
    expect(postCheck.scene.counts).toEqual({ A: 1, B: 2 })
    scene = postCheck.scene

    // 6. Total outage when B also fails and health check runs
    const downB = applyCanvasIntent(scene, {
      type: 'setAvailability',
      sceneRevision: scene.revision,
      target: 'B',
      online: false,
    })
    if (!downB.ok) throw new Error('expected ok')
    const checkNone = applyCanvasIntent(downB.scene, {
      type: 'checkHealth',
      sceneRevision: downB.scene.revision,
    })
    if (!checkNone.ok) throw new Error('expected ok')
    const outage = applyCanvasIntent(checkNone.scene, {
      type: 'sendRequest',
      sceneRevision: checkNone.scene.revision,
    })
    if (!outage.ok) throw new Error('expected ok')
    expect(outage.scene.lastRoutedTo).toBeNull()
    expect(outage.scene.lastRequestFailed).toBe(true)
    expect(outage.trace.messageKey).toBe('trace.no_healthy_backend')
    scene = outage.scene

    // 7. Restore A + health check rejoins rotation
    const upA = applyCanvasIntent(scene, {
      type: 'setAvailability',
      sceneRevision: scene.revision,
      target: 'A',
      online: true,
    })
    if (!upA.ok) throw new Error('expected ok')
    const checkRestored = applyCanvasIntent(upA.scene, {
      type: 'checkHealth',
      sceneRevision: upA.scene.revision,
    })
    if (!checkRestored.ok) throw new Error('expected ok')
    const routedA = applyCanvasIntent(checkRestored.scene, {
      type: 'sendRequest',
      sceneRevision: checkRestored.scene.revision,
    })
    if (!routedA.ok) throw new Error('expected ok')
    expect(routedA.scene.lastRoutedTo).toBe('A')
    expect(routedA.scene.lastRequestFailed).toBe(false)
  })

  test('Reset strictly increments scene.revision so pre-reset in-flight actions are rejected as STALE_REVISION', () => {
    const initialScene = createGraphScene('learn', 0)
    const stalePayloadFromRev0 = {
      type: 'setAvailability' as const,
      sceneRevision: 0,
      target: 'A' as const,
      online: false,
    }

    const step1 = applyCanvasIntent(initialScene, { type: 'sendRequest', sceneRevision: 0 })
    if (!step1.ok) throw new Error('expected ok')
    expect(step1.scene.revision).toBe(1)

    const reset = applyCanvasIntent(step1.scene, { type: 'reset', sceneRevision: 1 })
    if (!reset.ok) throw new Error('expected ok')
    // Must be monotonic (2), never 0!
    expect(reset.scene.revision).toBe(2)
    expect(reset.scene.counts).toEqual({ A: 0, B: 0 })
    expect(reset.scene.online).toEqual({ A: true, B: true })

    // Late mentor action from rev 0 MUST be rejected without mutating the reset scene
    const stale = applyCanvasIntent(reset.scene, stalePayloadFromRev0)
    expect(stale.ok).toBe(false)
    if (stale.ok) throw new Error('expected rejection')
    expect(stale.code).toBe('STALE_REVISION')
    expect(stale.reasonKey).toBe('reject.stale_revision')
    expect(stale.scene).toBe(reset.scene)
  })

  test('Draw palette: add Server B, reject reversed/duplicate/self-link/illegal ports/missing node without mutating scene', () => {
    let scene = createGraphScene('draw')
    expect(scene.nodes.find(n => n.id === 'B')?.present).toBe(false)

    // Connecting lb -> B before adding B from palette fails with NODE_NOT_PRESENT
    const beforeAdd = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'lb',
      to: 'B',
    })
    expect(beforeAdd.ok).toBe(false)
    if (!beforeAdd.ok) {
      expect(beforeAdd.code).toBe('NODE_NOT_PRESENT')
      expect(beforeAdd.hintKey).toBe('hint.draw.missing_server_b')
      expect(beforeAdd.scene).toBe(scene)
    }

    // Add Server B from palette
    const added = applyCanvasIntentWithScoring(scene, {
      type: 'addNode',
      sceneRevision: scene.revision,
      nodeId: 'B',
    })
    if (!added.ok) throw new Error('expected ok')
    expect(added.scene.nodes.find(n => n.id === 'B')?.present).toBe(true)
    expect(added.repairScore?.score).toBe(1)
    expect(added.repairScore?.firstUnmetHintKey).toBe('hint.draw.connect_server_b')
    scene = added.scene

    // Adding Server B a second time rejects cleanly
    const dupAdd = applyCanvasIntent(scene, {
      type: 'addNode',
      sceneRevision: scene.revision,
      nodeId: 'B',
    })
    expect(dupAdd.ok).toBe(false)
    if (!dupAdd.ok) expect(dupAdd.code).toBe('NODE_ALREADY_PRESENT')

    // Reversed edge (B -> lb) rejects with specific direction hint
    const reversed = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'B',
      to: 'lb',
    })
    expect(reversed.ok).toBe(false)
    if (!reversed.ok) {
      expect(reversed.code).toBe('REVERSED_EDGE')
      expect(reversed.hintKey).toBe('hint.draw.direction')
      expect(reversed.scene).toBe(scene)
    }

    // Self-link (lb -> lb) rejects
    const selfLink = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'lb',
      to: 'lb',
    })
    expect(selfLink.ok).toBe(false)
    if (!selfLink.ok) expect(selfLink.code).toBe('SELF_LINK')

    // Duplicate edge (lb -> A) rejects
    const duplicate = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'lb',
      to: 'A',
    })
    expect(duplicate.ok).toBe(false)
    if (!duplicate.ok) expect(duplicate.code).toBe('DUPLICATE_EDGE')

    // Non-reversed illegal bypass edges (client -> A, A -> B) reject with INVALID_PORT (Decision 1)
    const bypass = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'client',
      to: 'A',
    })
    expect(bypass.ok).toBe(false)
    if (!bypass.ok) {
      expect(bypass.code).toBe('INVALID_PORT')
      expect(bypass.hintKey).toBe('hint.draw.missing_client_link')
    }
    const peerLink = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'A',
      to: 'B',
    })
    expect(peerLink.ok).toBe(false)
    if (!peerLink.ok) expect(peerLink.code).toBe('INVALID_PORT')

    // Unknown node rejects with UNKNOWN_NODE
    const unknown = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'lb',
      to: 'C',
    })
    expect(unknown.ok).toBe(false)
    if (!unknown.ok) expect(unknown.code).toBe('UNKNOWN_NODE')

    // Trying to reverse valid edge lb -> A rejects with REVERSED_EDGE
    const revExisting = applyCanvasIntent(scene, {
      type: 'reverseEdge',
      sceneRevision: scene.revision,
      from: 'lb',
      to: 'A',
    })
    expect(revExisting.ok).toBe(false)
    if (!revExisting.ok) expect(revExisting.code).toBe('REVERSED_EDGE')

    // Connect lb -> B succeeds and passes full 3/3 Draw rubric (including both single-failure replays)
    const connected = applyCanvasIntentWithScoring(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'lb',
      to: 'B',
    })
    if (!connected.ok) throw new Error('expected ok')
    expect(RepairRubricResultSchema.parse(connected.repairScore)).toEqual({
      passed: true,
      score: 3,
      maxScore: 3,
      checks: {
        clientToBalancer: true,
        twoDistinctBackends: true,
        survivesSingleFailure: true,
      },
      firstUnmetHintKey: null,
    })

    // Removing client -> lb is allowed in Draw mode (Decision 2) and fails check #1 cleanly
    const removedClient = applyCanvasIntentWithScoring(connected.scene, {
      type: 'removeEdge',
      sceneRevision: connected.scene.revision,
      from: 'client',
      to: 'lb',
    })
    if (!removedClient.ok) throw new Error('expected ok')
    expect(removedClient.repairScore?.checks.clientToBalancer).toBe(false)
    expect(removedClient.repairScore?.firstUnmetHintKey).toBe('hint.draw.missing_client_link')

    // Sending without client -> lb fails with no_healthy_backend trace
    const disconnectedSend = applyCanvasIntent(removedClient.scene, {
      type: 'sendRequest',
      sceneRevision: removedClient.scene.revision,
    })
    if (!disconnectedSend.ok) throw new Error('expected ok')
    expect(disconnectedSend.scene.lastRequestFailed).toBe(true)
    expect(disconnectedSend.trace.messageKey).toBe('trace.no_healthy_backend')

    // Reset restores clean starting Draw state (B back in palette) with monotonic revision
    const reset = applyCanvasIntentWithScoring(disconnectedSend.scene, {
      type: 'reset',
      sceneRevision: disconnectedSend.scene.revision,
    })
    if (!reset.ok) throw new Error('expected ok')
    expect(reset.scene.revision).toBe(disconnectedSend.scene.revision + 1)
    expect(reset.scene.nodes.find(n => n.id === 'B')?.present).toBe(false)
    expect(reset.repairScore?.score).toBe(1)
  })

  test('Mode boundaries reject Draw-only edits in Learn mode', () => {
    const learn = createGraphScene('learn')
    const disallowed = applyCanvasIntent(learn, {
      type: 'removeEdge',
      sceneRevision: learn.revision,
      from: 'lb',
      to: 'A',
    })
    expect(disallowed.ok).toBe(false)
    if (!disallowed.ok) expect(disallowed.code).toBe('DISALLOWED_IN_MODE')
  })

  test('Test transfer grading: submitting unrepaired graph yields hint.test.repair_before_check, repairing passes A', () => {
    const testScene = createGraphScene('test')

    // Submitting BEFORE repairing lb -> A fails even if learner guesses 'none' (Decision 3)
    const unrepairedGuessA = gradePrediction(testScene, 'A', 'A')
    expect(unrepairedGuessA.correct).toBe(false)
    expect(unrepairedGuessA.actual).toBe('none')
    expect(unrepairedGuessA.hintKey).toBe('hint.test.repair_before_check')

    const unrepairedGuessNone = gradePrediction(testScene, 'none', 'A')
    expect(unrepairedGuessNone.correct).toBe(false)
    expect(unrepairedGuessNone.actual).toBe('none')
    expect(unrepairedGuessNone.hintKey).toBe('hint.test.repair_before_check')

    // Repair lb -> A and submit 'A' -> passes deterministically
    const repaired = applyCanvasIntent(testScene, {
      type: 'connectEdge',
      sceneRevision: testScene.revision,
      from: 'lb',
      to: 'A',
    })
    if (!repaired.ok) throw new Error('expected ok')
    const passed = gradePrediction(repaired.scene, 'A', 'A')
    expect(passed.correct).toBe(true)
    expect(passed.actual).toBe('A')
    expect(passed.scene.counts.A).toBe(1)
    expect(passed.hintKey).toBeNull()
  })

  test('networkFailoverActivity and describeGraphScene produce clean bilingual accessible summaries', () => {
    expect(networkFailoverActivity.id).toBe('network-failover')
    const draw = networkFailoverActivity.initialScene('draw')
    expect(gradeDraw(draw).passed).toBe(false)
    expect(describeGraphScene(draw, 'en')).toContain('Server B in palette')
    expect(describeGraphScene(draw, 'hi')).toContain('पैलेट में')
    expect(formatEngineMessage('trace.node_added', 'hi', { target: 'Server B' })).toContain('Server B')
  })
})

describe('#4 semantic lesson validator & anti-leak guard', () => {
  test('validates bilingualFailoverLessonFixture cleanly by replaying Learn, Draw, and Test', () => {
    const result = validateLessonSemantic(bilingualFailoverLessonFixture)
    expect(result).toEqual({ valid: true, errors: [] })
  })

  test('rejects a structurally valid lesson whose prediction.correct disagrees with deterministic replay', () => {
    const result = validateLessonSemantic(invalidWrongKeyLessonFixture)
    expect(result.valid).toBe(false)
    expect(result.errors.some(e => e.includes('disagrees with deterministic Learn replay'))).toBe(true)
  })

  test('rejects instructions that leak the answer before submission or stay in English for Hindi fields', () => {
    expect(
      detectAnswerLeak('The next request will go to Server B after the check.', ['Server B']),
    ).not.toBeNull()
    expect(detectAnswerLeak('सही उत्तर है Server B।', ['Server B'])).not.toBeNull()
    expect(
      detectAnswerLeak('Send two requests, take Server A offline, and predict the next route.', ['Server B']),
    ).toBeNull()

    const leakyLesson = structuredClone(bilingualFailoverLessonFixture)
    leakyLesson.steps[0].instruction.en = 'Server A fails, so the correct answer is Server B.'
    const leakyRes = validateLessonSemantic(leakyLesson)
    expect(leakyRes.valid).toBe(false)
    expect(leakyRes.errors.some(e => e.includes('leaks the outcome'))).toBe(true)

    const englishOnlyHindi = structuredClone(bilingualFailoverLessonFixture)
    englishOnlyHindi.steps[0].instruction.hi = 'Send two requests in English only.'
    const hiRes = validateLessonSemantic(englishOnlyHindi)
    expect(hiRes.valid).toBe(false)
    expect(hiRes.errors.some(e => e.includes('Devanagari'))).toBe(true)
  })
})

describe('#4 lesson player reducer (double-submit lock, retry, locale stability)', () => {
  test('preserves draft across locale switch, locks double submit, preserves firstResult on retry', () => {
    let state = createLessonPlayerState(bilingualFailoverLessonFixture, 'learn-failover', 'en')

    // Take A offline
    state = reduceLessonPlayer(state, {
      type: 'intent',
      intent: { type: 'setAvailability', sceneRevision: state.scene.revision, target: 'A', online: false },
    })
    // Select wrong choice 'A' and switch language to Hindi -> draft and scene stay intact
    state = reduceLessonPlayer(state, { type: 'selectChoice', choice: 'A' })
    state = reduceLessonPlayer(state, { type: 'setLocale', locale: 'hi' })
    expect(state.draftChoice).toBe('A')
    expect(state.scene.online.A).toBe(false)

    // Submit twice -> records exactly 1 attempt with firstResult = 'incorrect'
    state = reduceLessonPlayer(state, {
      type: 'submitPrediction',
      attemptId: 'att-1',
      submittedAt: '2026-12-27T00:10:00.000Z',
    })
    const afterFirstSubmit = state
    state = reduceLessonPlayer(state, {
      type: 'submitPrediction',
      attemptId: 'att-dup',
      submittedAt: '2026-12-27T00:10:01.000Z',
    })
    expect(state).toBe(afterFirstSubmit)
    expect(state.attempts).toHaveLength(1)
    expect(state.firstResult).toBe('incorrect')
    expect(state.lastHintKey).toBe('hint.learn.check_eligible_pool')

    // Retry keeps monotonic revision, preserves firstResult='incorrect', and links priorAttemptId
    const revBeforeRetry = state.scene.revision
    state = reduceLessonPlayer(state, { type: 'retryStep' })
    expect(state.scene.revision).toBe(revBeforeRetry + 1)
    expect(state.firstResult).toBe('incorrect')
    state = reduceLessonPlayer(state, {
      type: 'intent',
      intent: { type: 'setAvailability', sceneRevision: state.scene.revision, target: 'A', online: false },
    })
    state = reduceLessonPlayer(state, { type: 'selectChoice', choice: 'B' })
    state = reduceLessonPlayer(state, {
      type: 'submitPrediction',
      attemptId: 'att-2',
      submittedAt: '2026-12-27T00:10:30.000Z',
    })
    expect(state.attempts).toHaveLength(2)
    expect(state.attempts[1].correct).toBe(true)
    expect(state.attempts[1].priorAttemptId).toBe('att-1')
    expect(state.firstResult).toBe('incorrect')
    expect(state.completedStepIds).toContain('learn-failover')
  })
})
