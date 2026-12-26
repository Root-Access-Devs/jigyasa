import { z } from 'zod'
import {
  LabelSchema,
  LessonModeSchema,
  LocaleSchema,
  LongTextSchema,
  NodeIdSchema,
  ServerIdSchema,
  ShortIdSchema,
} from './common.ts'

export const ProposedActionSchema = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('setAvailability'),
    target: ServerIdSchema,
    online: z.boolean(),
    sceneRevision: z.number().int().nonnegative(),
    summary: LabelSchema,
  }),
  z.strictObject({
    type: z.literal('checkHealth'),
    sceneRevision: z.number().int().nonnegative(),
    summary: LabelSchema,
  }),
])
export type ProposedAction = z.infer<typeof ProposedActionSchema>

export const MentorBlockSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('explanation'),
    text: LongTextSchema,
    referencedNode: NodeIdSchema.nullable(),
  }),
  z.strictObject({
    kind: z.literal('clarification'),
    question: LabelSchema,
    choices: z.array(LabelSchema).min(2).max(4),
  }),
  z.strictObject({
    kind: z.literal('canvasAction'),
    requiresExplicitApply: z.literal(true),
    proposal: ProposedActionSchema,
  }),
  z.strictObject({
    kind: z.literal('prediction'),
    scenarioId: ShortIdSchema,
    prompt: LabelSchema,
  }),
  z.strictObject({
    kind: z.literal('hint'),
    misconceptionId: ShortIdSchema,
    text: LabelSchema,
  }),
])
export type MentorBlock = z.infer<typeof MentorBlockSchema>

export const MentorRequestSchema = z.strictObject({
  lessonId: ShortIdSchema,
  lessonRevision: z.number().int().positive(),
  stepId: ShortIdSchema,
  mode: LessonModeSchema,
  locale: LocaleSchema,
  sceneRevision: z.number().int().nonnegative(),
  turnId: ShortIdSchema,
  question: LongTextSchema,
  selectedNode: NodeIdSchema.nullable(),
  predictionPending: z.boolean(),
  idempotencyKey: ShortIdSchema,
})
export type MentorRequest = z.infer<typeof MentorRequestSchema>

export const MentorResponseSchema = z.discriminatedUnion('ok', [
  z.strictObject({
    ok: z.literal(true),
    source: z.enum(['guided', 'fixture', 'live']),
    turnId: ShortIdSchema,
    sceneRevision: z.number().int().nonnegative(),
    locale: LocaleSchema,
    decision: z.enum(['respond', 'propose_action', 'clarify']),
    caption: LongTextSchema,
    blocks: z.array(MentorBlockSchema).min(1).max(2),
    /** Always null when decision === 'clarify' (argument-free clarification rule). */
    proposedAction: ProposedActionSchema.nullable(),
  }).refine(
    res => (res.decision === 'clarify' ? res.proposedAction === null : true),
    'Clarification responses must carry no executable proposedAction',
  ),
  z.strictObject({
    ok: z.literal(false),
    turnId: ShortIdSchema,
    code: z.enum([
      'AUTH_REQUIRED',
      'PAID_DISABLED',
      'QUOTA_EXCEEDED',
      'STALE_REVISION',
      'INVALID_MODEL_OUTPUT',
      'UNAVAILABLE',
    ]),
    fallback: z.literal('guided'),
  }),
])
export type MentorResponse = z.infer<typeof MentorResponseSchema>
