import type {
  ExpandSectionRequest,
  ExpandSectionResponse,
  PlanCourseRequest,
  PlanCourseResponse,
} from '../learning/contracts/course.ts'

export const reviewedMatchPlanRequestFixture: PlanCourseRequest = {
  goal: 'Understand how load balancers handle failed servers',
  experience: 'I already know HTTP',
  minutes: 10,
  locale: 'hi',
  idempotencyKey: 'plan-match-1',
}

export const reviewedMatchPlanResponseFixture: PlanCourseResponse = {
  ok: true,
  source: 'reviewed_match',
  matchedCourseId: 'system-design-lb',
  outline: [
    {
      id: 'obj-routing',
      title: 'Round-robin request routing',
      estimatedMinutes: 3,
      exerciseType: 'interactive_lab',
      skippable: true,
      skipped: false,
      expanded: false,
    },
    {
      id: 'obj-health',
      title: 'Health checks & failure detection',
      estimatedMinutes: 4,
      exerciseType: 'prediction_mcq',
      skippable: false,
      skipped: false,
      expanded: false,
    },
    {
      id: 'obj-repair',
      title: 'Add a backup server & test failover',
      estimatedMinutes: 3,
      exerciseType: 'draw_repair',
      skippable: false,
      skipped: false,
      expanded: false,
    },
  ],
  totalMinutes: 10,
  paidCalls: 0,
}

export const freshPlanRequestFixture: PlanCourseRequest = {
  goal: 'Learn HTTP caching headers for web apps',
  experience: 'Beginner web developer',
  minutes: 10,
  locale: 'en',
  idempotencyKey: 'plan-fresh-1',
}

export const freshPlanResponseFixture: PlanCourseResponse = {
  ok: true,
  source: 'fixture',
  matchedCourseId: null,
  outline: [
    {
      id: 'obj-http-primer',
      title: 'Quick HTTP request/response primer',
      estimatedMinutes: 2,
      exerciseType: 'concept_check',
      skippable: true,
      skipped: false,
      expanded: false,
    },
    {
      id: 'obj-cache-hit',
      title: 'Cache hits vs misses',
      estimatedMinutes: 4,
      exerciseType: 'prediction_mcq',
      skippable: false,
      skipped: false,
      expanded: false,
    },
    {
      id: 'obj-ttl',
      title: 'Choosing Cache-Control max-age',
      estimatedMinutes: 4,
      exerciseType: 'concept_check',
      skippable: false,
      skipped: false,
      expanded: false,
    },
  ],
  totalMinutes: 10,
  paidCalls: 0,
}

export const expandSectionRequestFixture: ExpandSectionRequest = {
  courseId: 'custom-http-caching',
  objectiveId: 'obj-cache-hit',
  locale: 'en',
  idempotencyKey: 'expand-cache-1',
}

/** Custom expanded concept-check section rendered inline inside #9 Planner. */
export const expandSectionResponseFixture: ExpandSectionResponse = {
  ok: true,
  source: 'fixture',
  section: {
    objectiveId: 'obj-cache-hit',
    locale: 'en',
    title: 'Cache hits vs misses',
    instruction: 'A browser requests `/logo.png` with `Cache-Control: max-age=300`. Two minutes later it requests `/logo.png` again.',
    activityId: 'concept-check',
    formatLabel: 'Text & quiz format — interactive diagram coming soon',
    predictionQuestion: 'Where does the second request load `/logo.png` from?',
    options: [
      { id: 'cache', label: 'Browser cache (cache hit)' },
      { id: 'origin', label: 'Origin server (cache miss)' },
      { id: 'error', label: 'Request fails with 404' },
    ],
    correctOptionId: 'cache',
    hints: [
      'Compare two minutes (120 seconds) against max-age=300 seconds.',
      'A fresh cached entry avoids contacting the origin server.',
    ],
    explanation: '120 seconds is within the 300-second max-age window, so the browser serves the cached copy directly.',
  },
  paidCalls: 0,
}

export const rejectedAnswerLeakExpandFixture: ExpandSectionResponse = {
  ok: false,
  code: 'ANSWER_LEAK_DETECTED',
  fallbackCourseId: 'system-design-lb',
}

export const rejectedTranslationIntegrityFixture: ExpandSectionResponse = {
  ok: false,
  code: 'TRANSLATION_INTEGRITY_FAILED',
  fallbackCourseId: 'system-design-lb',
}
