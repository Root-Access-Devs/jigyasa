import type { AffordabilitySummary, Catalogue, Course } from '../learning/contracts/course.ts'

export const reviewedCourseFixture: Course = {
  schemaVersion: 1,
  id: 'system-design-lb',
  revision: 1,
  status: 'published',
  topic: 'System design',
  level: 'beginner',
  languages: ['en', 'hi'],
  estimatedMinutes: 10,
  title: {
    en: 'Load balancing & failover',
    hi: 'लोड बैलेंसिंग और फेलओवर',
  },
  summary: {
    en: 'Watch round-robin traffic, predict failover after a health check, and repair a broken backend diagram.',
    hi: 'राउंड-रॉबिन ट्रैफ़िक देखें, हेल्थ चेक के बाद फेलओवर का अनुमान लगाएँ और टूटे डायग्राम को ठीक करें।',
  },
  objectives: [
    {
      en: 'Trace round-robin requests across two healthy servers',
      hi: 'दो स्वस्थ सर्वरों पर राउंड-रॉबिन रिक्वेस्ट ट्रेस करें',
    },
    {
      en: 'Predict routing before and after a failed health check',
      hi: 'हेल्थ चेक से पहले और बाद में रूटिंग का अनुमान लगाएँ',
    },
    {
      en: 'Add a backup server and verify single-server failure recovery',
      hi: 'बैकअप सर्वर जोड़ें और एक सर्वर फेल होने पर रिकवरी जाँचें',
    },
  ],
  lessons: [
    {
      lessonId: 'lb-health',
      revision: 1,
      title: {
        en: 'Load balancing: health checks & failover',
        hi: 'लोड बैलेंसिंग: हेल्थ चेक और फेलओवर',
      },
      estimatedMinutes: 10,
      prerequisites: [],
    },
  ],
}

export const catalogueFixture: Catalogue = {
  schemaVersion: 1,
  courses: [reviewedCourseFixture],
}

export const unverifiedAffordabilityFixture: AffordabilitySummary = {
  verified: false,
  rateCardDate: '2026-12-26',
  sampleSize: 0,
  costKind: 'provider_marginal_estimate',
  courseGenerationInr: null,
  translationPerLanguageInr: null,
  studyDayExampleInr: null,
  freeFallbackCopy: {
    en: 'Practice this reviewed lesson without signing in—zero AI credits required.',
    hi: 'बिना साइन इन किए इस समीक्षा किए गए पाठ का अभ्यास करें—कोई AI क्रेडिट आवश्यक नहीं।',
  },
}

export const verifiedAffordabilityFixture: AffordabilitySummary = {
  verified: true,
  rateCardDate: '2026-12-26',
  sampleSize: 25,
  costKind: 'provider_marginal_estimate',
  courseGenerationInr: 1.4,
  translationPerLanguageInr: 0.6,
  studyDayExampleInr: 3.02,
  freeFallbackCopy: {
    en: 'Published lessons and cached audio replays remain free without an account.',
    hi: 'प्रकाशित पाठ और कैश्ड ऑडियो रिप्ले बिना अकाउंट के मुफ्त रहते हैं।',
  },
}

export const missingCourseIdFixture = 'missing-course'
