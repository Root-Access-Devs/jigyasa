import { z } from 'zod'

export const LocaleSchema = z.enum(['en', 'hi'])
export type Locale = z.infer<typeof LocaleSchema>

export const ShortIdSchema = z.string().trim().min(1).max(64)
export const LabelSchema = z.string().trim().min(1).max(256)
export const LongTextSchema = z.string().trim().min(1).max(1200)

export const BilingualTextSchema = z.strictObject({
  en: LongTextSchema,
  hi: LongTextSchema,
})
export type BilingualText = z.infer<typeof BilingualTextSchema>

export const NodeIdSchema = z.enum(['client', 'lb', 'A', 'B'])
export type NodeId = z.infer<typeof NodeIdSchema>

export const ServerIdSchema = z.enum(['A', 'B'])
export type ServerId = z.infer<typeof ServerIdSchema>

export const NodeKindSchema = z.enum(['client', 'balancer', 'server'])
export type NodeKind = z.infer<typeof NodeKindSchema>

export const AnswerChoiceSchema = z.enum(['A', 'B', 'none'])
export type AnswerChoice = z.infer<typeof AnswerChoiceSchema>

export const LessonModeSchema = z.enum(['learn', 'draw', 'test'])
export type LessonMode = z.infer<typeof LessonModeSchema>

/**
 * Exports a strict JSON Schema via Zod 4's built-in z.toJSONSchema()
 * suitable for Sarvam v2/chat/completions `response_format.json_schema`.
 */
export function toStrictJsonSchema(schema: z.ZodType): Record<string, unknown> {
  return z.toJSONSchema(schema, { target: 'draft-2020-12' }) as Record<string, unknown>
}
