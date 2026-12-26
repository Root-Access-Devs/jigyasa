import {
  BilingualLessonSchema,
  type BilingualLesson,
  type GraphScene,
  type SemanticValidationResult,
} from './contracts/index.ts'
import { gradeDraw, gradePrediction } from './grading.ts'
import { applyCanvasIntent, hasEdge } from './simulation.ts'

const DEVANAGARI_RE = /[\u0900-\u097F]/

const EXPLICIT_ANSWER_LEAK_PATTERNS: readonly RegExp[] = [
  /\b(?:the\s+)?(?:correct\s+)?answer\s+is\b/i,
  /\b(?:next\s+request|traffic)\s+(?:will\s+)?(?:go(?:es)?|route(?:s)?)\s+to\s+server\s+[ab]\b/i,
  /सही\s*(?:उत्तर|जवाब)\s*(?:है|:)/,
  /अगली\s+रिक्वेस्ट\s+Server\s+[AB]\s+पर\s+जाएगी/i,
]

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Deterministic pre-submission answer-leak detector reusable by #4 (lessons) and #9 (Course Planner).
 * Flags instructions that reveal the answer directly before the learner commits to a prediction.
 */
export function detectAnswerLeak(
  instruction: string,
  correctOptionLabels: readonly string[],
): string | null {
  for (const pattern of EXPLICIT_ANSWER_LEAK_PATTERNS) {
    if (pattern.test(instruction)) {
      return `Instruction leaks the outcome before submission (matched ${pattern.source})`
    }
  }
  for (const label of correctOptionLabels) {
    const trimmed = label.trim()
    if (!trimmed) continue
    const explicitReveal = new RegExp(
      `(?:answer|solution|result|उत्तर|जवाब)\\s*(?:is|:|=|है)?\\s*${escapeRegex(trimmed)}\\b`,
      'i',
    )
    if (explicitReveal.test(instruction)) {
      return `Instruction explicitly states correct option "${trimmed}" before submission`
    }
  }
  return null
}

function replayLearnExpectedAnswer(initialScene: GraphScene): string {
  let scene = initialScene
  for (let i = 0; i < 2; i++) {
    const step = applyCanvasIntent(scene, { type: 'sendRequest', sceneRevision: scene.revision })
    if (step.ok) scene = step.scene
  }
  const down = applyCanvasIntent(scene, {
    type: 'setAvailability',
    sceneRevision: scene.revision,
    target: 'A',
    online: false,
  })
  if (down.ok) scene = down.scene
  return gradePrediction(scene, 'B').actual
}

function replayTestExpectedAnswer(initialScene: GraphScene): string {
  let scene = initialScene
  if (!hasEdge(scene, 'lb', 'A')) {
    const repair = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'lb',
      to: 'A',
    })
    if (repair.ok) scene = repair.scene
  } else if (!hasEdge(scene, 'lb', 'B')) {
    const repair = applyCanvasIntent(scene, {
      type: 'connectEdge',
      sceneRevision: scene.revision,
      from: 'lb',
      to: 'B',
    })
    if (repair.ok) scene = repair.scene
  }
  return gradePrediction(scene, 'A').actual
}

function verifyDrawSolvable(initialScene: GraphScene): string | null {
  if (gradeDraw(initialScene).passed) {
    return 'Draw step initialScene already passes the repair rubric before any learner edit'
  }
  let scene = initialScene
  const added = applyCanvasIntent(scene, {
    type: 'addNode',
    sceneRevision: scene.revision,
    nodeId: 'B',
  })
  if (added.ok) scene = added.scene

  const connected = applyCanvasIntent(scene, {
    type: 'connectEdge',
    sceneRevision: scene.revision,
    from: 'lb',
    to: 'B',
  })
  if (connected.ok) scene = connected.scene

  const rubric = gradeDraw(scene)
  if (!rubric.passed) {
    return `Draw step cannot be solved by adding Server B and connecting lb -> B (score ${rubric.score}/3)`
  }
  return null
}

/**
 * Validates a lesson both structurally (strict Zod 4 schema) and semantically:
 * - Verifies Hindi copy contains Devanagari (catches accidental English-only translations)
 * - Checks instructions for pre-submission answer leaks
 * - Replays Learn & Test steps through the deterministic simulator to prove `prediction.correct` matches
 * - Verifies Draw steps start unsolved and reach 3/3 when Server B is added and connected
 */
export function validateLessonSemantic(rawLesson: unknown): SemanticValidationResult {
  const parsed = BilingualLessonSchema.safeParse(rawLesson)
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map(i => `${i.path.join('.') || 'lesson'}: ${i.message}`),
    }
  }

  const lesson: BilingualLesson = parsed.data
  const errors: string[] = []

  if (!DEVANAGARI_RE.test(lesson.title.hi) || !DEVANAGARI_RE.test(lesson.goal.hi)) {
    errors.push('Lesson Hindi title and goal must contain Devanagari text')
  }

  for (const step of lesson.steps) {
    if (!DEVANAGARI_RE.test(step.instruction.hi)) {
      errors.push(`Step ${step.id}: Hindi instruction must contain Devanagari text`)
    }

    if (step.mode === 'draw') {
      const drawError = verifyDrawSolvable(step.initialScene)
      if (drawError) errors.push(`Step ${step.id}: ${drawError}`)
    }

    if (step.prediction) {
      if (!DEVANAGARI_RE.test(step.prediction.question.hi) || !DEVANAGARI_RE.test(step.prediction.explanation.hi)) {
        errors.push(`Step ${step.id}: Hindi prediction question and explanation must contain Devanagari text`)
      }

      const correctOpt = step.prediction.options.find(o => o.id === step.prediction!.correct)
      const labels = correctOpt ? [correctOpt.label.en, correctOpt.label.hi] : []
      for (const locale of ['en', 'hi'] as const) {
        const leak = detectAnswerLeak(step.instruction[locale], labels)
        if (leak) errors.push(`Step ${step.id} (${locale}): ${leak}`)
      }

      if (step.mode === 'learn') {
        const actual = replayLearnExpectedAnswer(step.initialScene)
        if (actual !== step.prediction.correct) {
          errors.push(
            `Step ${step.id}: prediction.correct "${step.prediction.correct}" disagrees with deterministic Learn replay "${actual}"`,
          )
        }
      } else if (step.mode === 'test') {
        const actual = replayTestExpectedAnswer(step.initialScene)
        if (actual !== step.prediction.correct) {
          errors.push(
            `Step ${step.id}: prediction.correct "${step.prediction.correct}" disagrees with deterministic Test replay "${actual}"`,
          )
        }
      }
    }
  }

  return { valid: errors.length === 0, errors }
}
