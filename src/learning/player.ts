import { applyAction, checkHealth, initial, send } from './simulation.ts'
import type { Answer } from './contract.ts'
import type {
  ActionResult,
  AnswerChoice,
  Attempt,
  BilingualLesson,
  CanvasIntent,
  GraphScene,
  HintKey,
  Locale,
  RepairRubricResult,
  TraceEvent,
} from './contracts/index.ts'
import { applyCanvasIntentWithScoring, gradeDraw, gradePrediction } from './grading.ts'

// ============================================================================
// S0 Legacy Player Reducer (retained until #3/#7 replace GuidedLesson.tsx)
// ============================================================================

export const start = () => ({
  scene: initial(),
  phase: 'explore' as 'explore' | 'predict' | 'result',
  choice: null as Answer | null,
})
type Event = { type: 'send' | 'fail' | 'submit' | 'reset' } | { type: 'select'; choice: Answer }

export function player(s: ReturnType<typeof start>, event: Event): ReturnType<typeof start> {
  if (event.type === 'reset') return start()
  if (s.phase === 'explore') {
    if (event.type === 'send') return { ...s, scene: send(s.scene) }
    if (event.type === 'fail') {
      return {
        ...s,
        phase: 'predict',
        scene: applyAction(s.scene, {
          sceneRevision: s.scene.revision,
          type: 'setAvailability',
          target: 'A',
          online: false,
        }),
      }
    }
  }
  if (s.phase === 'predict') {
    if (event.type === 'select') return { ...s, choice: event.choice }
    if (event.type === 'submit' && s.choice) {
      return { ...s, phase: 'result', scene: send(checkHealth(s.scene)) }
    }
  }
  return s
}

// ============================================================================
// #4 Full Lesson Player Reducer (Monotonic Revision · Double-Submit Lock · Retry)
// ============================================================================

export interface LessonPlayerState {
  lesson: BilingualLesson
  activeStepId: string
  locale: Locale
  scene: GraphScene
  draftChoice: AnswerChoice | null
  submitted: boolean
  attempts: Attempt[]
  firstResult: 'correct' | 'incorrect' | null
  hintsUsed: number
  completedStepIds: string[]
  lastTrace: TraceEvent | null
  lastRejection: Extract<ActionResult, { ok: false }> | null
  lastRepairScore: RepairRubricResult | null
  lastHintKey: HintKey | null
}

export type LessonPlayerEvent =
  | { type: 'intent'; intent: CanvasIntent }
  | { type: 'selectChoice'; choice: AnswerChoice }
  | { type: 'submitPrediction'; attemptId: string; submittedAt: string }
  | { type: 'retryStep' }
  | { type: 'requestHint' }
  | { type: 'setLocale'; locale: Locale }
  | { type: 'goToStep'; stepId: string }

function getStep(lesson: BilingualLesson, stepId: string) {
  return lesson.steps.find(s => s.id === stepId) ?? lesson.steps[0]
}

export function createLessonPlayerState(
  lesson: BilingualLesson,
  stepId?: string,
  locale: Locale = 'en',
): LessonPlayerState {
  const step = stepId ? getStep(lesson, stepId) : lesson.steps[0]
  return {
    lesson,
    activeStepId: step.id,
    locale,
    scene: step.initialScene,
    draftChoice: null,
    submitted: false,
    attempts: [],
    firstResult: null,
    hintsUsed: 0,
    completedStepIds: [],
    lastTrace: null,
    lastRejection: null,
    lastRepairScore: step.mode === 'draw' ? gradeDraw(step.initialScene) : null,
    lastHintKey: null,
  }
}

export function reduceLessonPlayer(
  state: LessonPlayerState,
  event: LessonPlayerEvent,
): LessonPlayerState {
  const step = getStep(state.lesson, state.activeStepId)

  switch (event.type) {
    case 'setLocale': {
      // Switching language preserves scene, counters, draft choice, and attempts.
      if (state.locale === event.locale) return state
      return { ...state, locale: event.locale }
    }

    case 'goToStep': {
      const target = state.lesson.steps.find(s => s.id === event.stepId)
      if (!target || target.id === state.activeStepId) return state
      const nextScene: GraphScene = {
        ...target.initialScene,
        revision: state.scene.revision + 1,
      }
      return {
        ...state,
        activeStepId: target.id,
        scene: nextScene,
        draftChoice: null,
        submitted: false,
        lastTrace: null,
        lastRejection: null,
        lastRepairScore: target.mode === 'draw' ? gradeDraw(nextScene) : null,
        lastHintKey: null,
      }
    }

    case 'intent': {
      const result = applyCanvasIntentWithScoring(state.scene, event.intent, {
        allowedIntents: step.allowedIntents,
      })
      if (!result.ok) {
        return {
          ...state,
          lastRejection: result,
          lastHintKey: result.hintKey ?? state.lastHintKey,
        }
      }
      const repairScore = result.repairScore ?? state.lastRepairScore
      const completedStepIds =
        step.mode === 'draw' && repairScore?.passed && !state.completedStepIds.includes(step.id)
          ? [...state.completedStepIds, step.id]
          : state.completedStepIds
      const isReset = event.intent.type === 'reset'
      return {
        ...state,
        scene: result.scene,
        draftChoice: isReset ? null : state.draftChoice,
        submitted: isReset ? false : state.submitted,
        lastTrace: result.trace,
        lastRejection: null,
        lastRepairScore: repairScore,
        lastHintKey: repairScore?.firstUnmetHintKey ?? null,
        completedStepIds,
      }
    }

    case 'selectChoice': {
      if (state.submitted || !step.prediction) return state
      return { ...state, draftChoice: event.choice }
    }

    case 'submitPrediction': {
      // Double-submit lock: ignores repeat submit once graded or without an explicit choice.
      if (state.submitted || !step.prediction || !state.draftChoice) return state
      const graded = gradePrediction(state.scene, state.draftChoice, step.prediction.correct)
      const priorStepAttempts = state.attempts.filter(a => a.stepId === step.id)
      const priorAttemptId =
        priorStepAttempts.length > 0 ? priorStepAttempts[priorStepAttempts.length - 1].attemptId : null
      const attempt: Attempt = {
        attemptId: event.attemptId,
        stepId: step.id,
        choice: state.draftChoice,
        correct: graded.correct,
        submittedAt: event.submittedAt,
        priorAttemptId,
      }
      const firstResult =
        state.firstResult ?? (graded.correct ? 'correct' : 'incorrect')
      const completedStepIds =
        graded.correct && !state.completedStepIds.includes(step.id)
          ? [...state.completedStepIds, step.id]
          : state.completedStepIds
      return {
        ...state,
        scene: graded.scene,
        submitted: true,
        attempts: [...state.attempts, attempt],
        firstResult,
        completedStepIds,
        lastTrace: graded.trace,
        lastRejection: null,
        lastHintKey: graded.hintKey,
      }
    }

    case 'retryStep': {
      if (!state.submitted) return state
      // Reset the step's scene with a strictly monotonic revision while preserving firstResult & attempts.
      const nextScene: GraphScene = {
        ...step.initialScene,
        revision: state.scene.revision + 1,
      }
      return {
        ...state,
        scene: nextScene,
        draftChoice: null,
        submitted: false,
        lastTrace: null,
        lastRejection: null,
        lastHintKey: null,
      }
    }

    case 'requestHint': {
      return { ...state, hintsUsed: state.hintsUsed + 1 }
    }
  }
}
