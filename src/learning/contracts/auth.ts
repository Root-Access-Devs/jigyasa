import { z } from 'zod'
import { AffordabilitySummarySchema } from './course.ts'
import { ShortIdSchema } from './common.ts'

export const AuthSessionSchema = z.discriminatedUnion('status', [
  z.strictObject({
    status: z.literal('guest'),
  }),
  z.strictObject({
    status: z.literal('expired'),
    reason: z.literal('session_expired'),
  }),
  z.strictObject({
    status: z.literal('authenticated'),
    userId: ShortIdSchema,
    displayName: z.string().trim().min(1).max(120),
    provider: z.literal('google'),
  }),
])
export type AuthSession = z.infer<typeof AuthSessionSchema>

export const AllowanceModeSchema = z.enum(['normal', 'voice_paused', 'guided_only'])
export type AllowanceMode = z.infer<typeof AllowanceModeSchema>

export const AllowanceSummarySchema = z.strictObject({
  signedIn: z.boolean(),
  dailyCapInr: z.number().nonnegative(),
  spentInr: z.number().nonnegative(),
  remainingInr: z.number().nonnegative(),
  resetsAt: z.string().datetime(),
  mode: AllowanceModeSchema,
  guestFreePath: z.literal(true),
  affordability: AffordabilitySummarySchema.optional(),
})
export type AllowanceSummary = z.infer<typeof AllowanceSummarySchema>

export const PaidOperationSchema = z.enum([
  'mentor_turn',
  'course_plan',
  'section_expand',
  'speech_transcribe',
  'speech_synthesize',
])
export type PaidOperation = z.infer<typeof PaidOperationSchema>

export const PaidGateErrorCodeSchema = z.enum([
  'AUTH_REQUIRED',
  'SESSION_EXPIRED',
  'FORBIDDEN_OWNER',
  'PAID_DISABLED',
  'VOICE_PAUSED_AT_80_CAP',
  'QUOTA_EXCEEDED',
  'RATE_LIMITED',
  'IDEMPOTENCY_CONFLICT',
  'BUDGET_STORE_UNAVAILABLE',
])
export type PaidGateErrorCode = z.infer<typeof PaidGateErrorCodeSchema>
