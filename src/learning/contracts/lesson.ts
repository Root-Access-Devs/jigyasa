import { z } from 'zod'
import {
  AnswerChoiceSchema,
  BilingualTextSchema,
  LessonModeSchema,
  LocaleSchema,
  NodeIdSchema,
  ShortIdSchema,
} from './common.ts'
import { GraphSceneSchema } from './graph.ts'

export const PredictionOptionSchema = z.strictObject({
  id: AnswerChoiceSchema,
  label: BilingualTextSchema,
})
export type PredictionOption = z.infer<typeof PredictionOptionSchema>

export const LessonHintSchema = z.strictObject({
  id: ShortIdSchema,
  level: z.enum(['first_error', 'second_error', 'draw_direction', 'draw_missing_server']),
  text: BilingualTextSchema,
})
export type LessonHint = z.infer<typeof LessonHintSchema>

export const LessonPredictionSchema = z.strictObject({
  id: ShortIdSchema,
  question: BilingualTextSchema,
  options: z.array(PredictionOptionSchema).length(3),
  correct: AnswerChoiceSchema,
  explanation: BilingualTextSchema,
}).refine(
  p => new Set(p.options.map(o => o.id)).size === 3,
  'Prediction option IDs must be unique',
)
export type LessonPrediction = z.infer<typeof LessonPredictionSchema>

export const LessonStepSchema = z.strictObject({
  id: ShortIdSchema,
  mode: LessonModeSchema,
  title: BilingualTextSchema,
  instruction: BilingualTextSchema,
  initialScene: GraphSceneSchema,
  allowedIntents: z.array(
    z.enum([
      'sendRequest',
      'checkHealth',
      'setAvailability',
      'addNode',
      'connectEdge',
      'removeEdge',
      'reverseEdge',
      'reset',
    ]),
  ).min(1),
  prediction: LessonPredictionSchema.optional(),
  hints: z.array(LessonHintSchema).max(6),
  guidedPrompt: BilingualTextSchema.optional(),
})
export type LessonStep = z.infer<typeof LessonStepSchema>

export const BilingualLessonSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: ShortIdSchema,
  revision: z.number().int().positive(),
  courseId: ShortIdSchema,
  activityId: z.literal('network-failover'),
  title: BilingualTextSchema,
  goal: BilingualTextSchema,
  assumptions: BilingualTextSchema,
  nodeLabels: z.record(NodeIdSchema, BilingualTextSchema),
  terms: z.array(z.string().trim().min(1).max(64)).max(50),
  steps: z.array(LessonStepSchema).min(1).max(6),
}).refine(
  lesson => new Set(lesson.steps.map(s => s.id)).size === lesson.steps.length,
  'Lesson step IDs must be unique',
)
export type BilingualLesson = z.infer<typeof BilingualLessonSchema>

export const AttemptSchema = z.strictObject({
  attemptId: ShortIdSchema,
  stepId: ShortIdSchema,
  choice: AnswerChoiceSchema,
  correct: z.boolean(),
  submittedAt: z.string().datetime(),
  priorAttemptId: ShortIdSchema.nullable(),
})
export type Attempt = z.infer<typeof AttemptSchema>

/**
 * Guest/account checkpoint snapshot. Never stores active mic state,
 * pending audio playback, or payment authorization.
 */
export const CheckpointV1Schema = z.strictObject({
  schemaVersion: z.literal(1),
  courseId: ShortIdSchema,
  courseRevision: z.number().int().positive(),
  lessonId: ShortIdSchema,
  lessonRevision: z.number().int().positive(),
  locale: LocaleSchema,
  activeStepId: ShortIdSchema,
  scene: GraphSceneSchema,
  draftChoice: AnswerChoiceSchema.nullable(),
  attempts: z.array(AttemptSchema),
  firstResult: z.enum(['correct', 'incorrect']).nullable(),
  hintsUsed: z.number().int().nonnegative(),
  completedStepIds: z.array(ShortIdSchema),
  checkpointVersion: z.number().int().nonnegative(),
  updatedAt: z.string().datetime(),
})
export type CheckpointV1 = z.infer<typeof CheckpointV1Schema>

export interface ProgressStore {
  load(lessonId: string): Promise<CheckpointV1 | null>
  save(checkpoint: CheckpointV1): Promise<{ ok: true } | { ok: false; code: 'STALE_VERSION' | 'STORAGE_ERROR' }>
  clear(lessonId: string): Promise<void>
}

export interface SemanticValidationResult {
  valid: boolean
  errors: string[]
}
