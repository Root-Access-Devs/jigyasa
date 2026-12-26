import type {
  ActionResult,
  ActivityDefinition,
  AnswerChoice,
  CanvasIntent,
  GraphScene,
  HintKey,
  RepairRubricResult,
  ServerId,
  TraceEvent,
} from './contracts/index.ts'
import {
  applyCanvasIntent,
  createGraphScene,
  describeGraphScene,
  hasEdge,
  isNodePresent,
  type ApplyIntentOptions,
} from './simulation.ts'

function replaySingleFailure(scene: GraphScene, failedServer: ServerId): boolean {
  const healthyServer: ServerId = failedServer === 'A' ? 'B' : 'A'
  const cleanCopy: GraphScene = {
    ...scene,
    mode: 'draw',
    revision: 0,
    cursor: 0,
    online: { A: true, B: true },
    eligible: { A: true, B: true },
    counts: { A: 0, B: 0 },
    lastRoutedTo: null,
    lastRequestFailed: false,
  }

  const down = applyCanvasIntent(cleanCopy, {
    type: 'setAvailability',
    sceneRevision: cleanCopy.revision,
    target: failedServer,
    online: false,
  })
  if (!down.ok) return false

  const checked = applyCanvasIntent(down.scene, {
    type: 'checkHealth',
    sceneRevision: down.scene.revision,
  })
  if (!checked.ok) return false

  const sent = applyCanvasIntent(checked.scene, {
    type: 'sendRequest',
    sceneRevision: checked.scene.revision,
  })
  if (!sent.ok) return false

  return (
    !sent.scene.lastRequestFailed &&
    sent.scene.lastRoutedTo === healthyServer &&
    sent.scene.counts[healthyServer] === 1
  )
}

/**
 * Deterministic 3-point Draw rubric evaluated on clean copies without mutating the learner's scene:
 * 1. client -> lb path present
 * 2. Both Server A and Server B present with distinct outbound links (lb -> A, lb -> B)
 * 3. Clean failure replay succeeds when Server A fails alone AND when Server B fails alone
 */
export function gradeDraw(scene: GraphScene): RepairRubricResult {
  const clientToBalancer =
    isNodePresent(scene, 'client') &&
    isNodePresent(scene, 'lb') &&
    hasEdge(scene, 'client', 'lb')

  const aPresent = isNodePresent(scene, 'A')
  const bPresent = isNodePresent(scene, 'B')
  const lbToA = hasEdge(scene, 'lb', 'A')
  const lbToB = hasEdge(scene, 'lb', 'B')
  const twoDistinctBackends = aPresent && bPresent && lbToA && lbToB

  const survivesSingleFailure =
    clientToBalancer && twoDistinctBackends
      ? replaySingleFailure(scene, 'A') && replaySingleFailure(scene, 'B')
      : false

  const score =
    (clientToBalancer ? 1 : 0) +
    (twoDistinctBackends ? 1 : 0) +
    (survivesSingleFailure ? 1 : 0)

  let firstUnmetHintKey: HintKey | null = null
  if (!clientToBalancer) {
    firstUnmetHintKey = 'hint.draw.missing_client_link'
  } else if (!bPresent) {
    firstUnmetHintKey = 'hint.draw.missing_server_b'
  } else if (!lbToB || !lbToA) {
    firstUnmetHintKey = 'hint.draw.connect_server_b'
  } else if (!survivesSingleFailure) {
    firstUnmetHintKey = 'hint.draw.single_failure_replay'
  }

  return {
    passed: score === 3,
    score,
    maxScore: 3,
    checks: {
      clientToBalancer,
      twoDistinctBackends,
      survivesSingleFailure,
    },
    firstUnmetHintKey,
  }
}

/** Convenience wrapper that applies a canvas intent and attaches live Draw rubric scoring in Draw mode. */
export function applyCanvasIntentWithScoring(
  scene: GraphScene,
  rawIntent: unknown,
  options?: ApplyIntentOptions,
): ActionResult {
  const result = applyCanvasIntent(scene, rawIntent, options)
  if (result.ok && result.scene.mode === 'draw') {
    return { ...result, repairScore: gradeDraw(result.scene) }
  }
  return result
}

export interface PredictionGradeResult {
  correct: boolean
  choice: AnswerChoice
  actual: AnswerChoice
  scene: GraphScene
  trace: TraceEvent
  hintKey: HintKey | null
}

/**
 * Deterministically grades a Learn or Test prediction by running checkHealth followed by sendRequest
 * on the learner's current scene. When `expectedOutcome` is provided (e.g. 'A' for the Test transfer
 * step), passing requires BOTH that the learner's choice matches the simulator AND that the repaired
 * graph achieves the expected outcome (preventing an unrepaired 'none' guess from passing Test).
 */
export function gradePrediction(
  scene: GraphScene,
  choice: AnswerChoice,
  expectedOutcome?: AnswerChoice,
): PredictionGradeResult {
  const checked = applyCanvasIntent(scene, {
    type: 'checkHealth',
    sceneRevision: scene.revision,
  })
  const postCheck = checked.ok ? checked.scene : scene

  const sent = applyCanvasIntent(postCheck, {
    type: 'sendRequest',
    sceneRevision: postCheck.revision,
  })
  if (!sent.ok) {
    throw new Error(`Unexpected rejection during prediction grading: ${sent.code}`)
  }

  const actual: AnswerChoice =
    sent.scene.lastRequestFailed || sent.scene.lastRoutedTo === null ? 'none' : sent.scene.lastRoutedTo
  const graphMatchesObjective = expectedOutcome === undefined ? true : actual === expectedOutcome
  const correct = choice === actual && graphMatchesObjective

  let hintKey: HintKey | null = null
  if (!correct) {
    hintKey =
      scene.mode === 'test' && (actual === 'none' || !graphMatchesObjective)
        ? 'hint.test.repair_before_check'
        : 'hint.learn.check_eligible_pool'
  }

  return {
    correct,
    choice,
    actual,
    scene: sent.scene,
    trace: sent.trace,
    hintKey,
  }
}

/** Registered activity definition consumed by #5 React Flow Canvas & ActivityRegistry. */
export const networkFailoverActivity: ActivityDefinition<GraphScene, CanvasIntent> = {
  id: 'network-failover',
  version: 1,
  titleKey: 'lb-health',
  initialScene: createGraphScene,
  applyIntent: applyCanvasIntentWithScoring,
  gradeDraw,
  accessibleSummary: describeGraphScene,
}
