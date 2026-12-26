import { z } from 'zod'
import {
  BilingualTextSchema,
  LabelSchema,
  LocaleSchema,
  LongTextSchema,
  ShortIdSchema,
} from './common.ts'

export const CourseLessonRefSchema = z.strictObject({
  lessonId: ShortIdSchema,
  revision: z.number().int().positive(),
  title: BilingualTextSchema,
  estimatedMinutes: z.number().int().positive().max(60),
  prerequisites: z.array(ShortIdSchema),
})
export type CourseLessonRef = z.infer<typeof CourseLessonRefSchema>

export const CourseSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: ShortIdSchema,
  revision: z.number().int().positive(),
  status: z.enum(['draft', 'reviewed', 'published', 'retired']),
  topic: LabelSchema,
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  languages: z.array(LocaleSchema).min(1),
  estimatedMinutes: z.number().int().positive().max(120),
  title: BilingualTextSchema,
  summary: BilingualTextSchema,
  objectives: z.array(BilingualTextSchema).min(1).max(6),
  lessons: z.array(CourseLessonRefSchema).min(1),
})
export type Course = z.infer<typeof CourseSchema>

export const CatalogueSchema = z.strictObject({
  schemaVersion: z.literal(1),
  courses: z.array(CourseSchema).min(1),
})
export type Catalogue = z.infer<typeof CatalogueSchema>

export const AffordabilitySummarySchema = z.strictObject({
  verified: z.boolean(),
  rateCardDate: z.string().trim().min(1).max(32),
  sampleSize: z.number().int().nonnegative(),
  costKind: z.literal('provider_marginal_estimate'),
  courseGenerationInr: z.number().nonnegative().nullable(),
  translationPerLanguageInr: z.number().nonnegative().nullable(),
  studyDayExampleInr: z.number().nonnegative().nullable(),
  freeFallbackCopy: BilingualTextSchema,
})
export type AffordabilitySummary = z.infer<typeof AffordabilitySummarySchema>

export const PlannedObjectiveSchema = z.strictObject({
  id: ShortIdSchema,
  title: LabelSchema,
  estimatedMinutes: z.number().int().positive().max(30),
  exerciseType: z.enum(['interactive_lab', 'prediction_mcq', 'draw_repair', 'concept_check']),
  skippable: z.boolean(),
  skipped: z.boolean(),
  expanded: z.boolean(),
})
export type PlannedObjective = z.infer<typeof PlannedObjectiveSchema>

export const PlanCourseRequestSchema = z.strictObject({
  goal: LongTextSchema,
  experience: LabelSchema,
  minutes: z.number().int().min(5).max(60),
  locale: LocaleSchema,
  idempotencyKey: ShortIdSchema,
})
export type PlanCourseRequest = z.infer<typeof PlanCourseRequestSchema>

export const PlanCourseResponseSchema = z.discriminatedUnion('ok', [
  z.strictObject({
    ok: z.literal(true),
    source: z.enum(['reviewed_match', 'fixture', 'generated']),
    matchedCourseId: ShortIdSchema.nullable(),
    outline: z.array(PlannedObjectiveSchema).min(3).max(5),
    totalMinutes: z.number().int().positive(),
    paidCalls: z.number().int().nonnegative(),
  }),
  z.strictObject({
    ok: z.literal(false),
    code: z.enum(['AUTH_REQUIRED', 'PAID_DISABLED', 'QUOTA_EXCEEDED', 'INVALID_PLAN', 'UNAVAILABLE']),
    fallbackCourseId: ShortIdSchema,
  }),
])
export type PlanCourseResponse = z.infer<typeof PlanCourseResponseSchema>

export const ExpandSectionRequestSchema = z.strictObject({
  courseId: ShortIdSchema,
  objectiveId: ShortIdSchema,
  locale: LocaleSchema,
  idempotencyKey: ShortIdSchema,
})
export type ExpandSectionRequest = z.infer<typeof ExpandSectionRequestSchema>

/**
 * Expanded custom section rendered inline inside #9 Planner.
 * Reviewed load-balancing matches link directly to /lessons/lb-health;
 * custom topics render as concept-check cards with local MCQ grading and hints.
 */
export const ExpandedSectionSchema = z.strictObject({
  objectiveId: ShortIdSchema,
  locale: LocaleSchema,
  title: LabelSchema,
  instruction: LongTextSchema,
  activityId: z.enum(['network-failover', 'concept-check']),
  formatLabel: LabelSchema,
  predictionQuestion: LongTextSchema,
  options: z.array(z.strictObject({ id: ShortIdSchema, label: LabelSchema })).min(2).max(4),
  correctOptionId: ShortIdSchema,
  hints: z.array(LabelSchema).min(1).max(2),
  explanation: LongTextSchema,
}).refine(
  section =>
    new Set(section.options.map(o => o.id)).size === section.options.length &&
    section.options.some(o => o.id === section.correctOptionId),
  'ExpandedSection options must have unique IDs and include correctOptionId',
)
export type ExpandedSection = z.infer<typeof ExpandedSectionSchema>

export const ExpandSectionResponseSchema = z.discriminatedUnion('ok', [
  z.strictObject({
    ok: z.literal(true),
    source: z.enum(['reviewed', 'fixture', 'generated']),
    section: ExpandedSectionSchema,
    paidCalls: z.number().int().nonnegative(),
  }),
  z.strictObject({
    ok: z.literal(false),
    code: z.enum([
      'AUTH_REQUIRED',
      'PAID_DISABLED',
      'QUOTA_EXCEEDED',
      'ANSWER_LEAK_DETECTED',
      'TRANSLATION_INTEGRITY_FAILED',
      'UNAVAILABLE',
    ]),
    fallbackCourseId: ShortIdSchema,
  }),
])
export type ExpandSectionResponse = z.infer<typeof ExpandSectionResponseSchema>
