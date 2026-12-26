import type {
  Glossary,
  SpeechSynthesizeResponse,
  SpeechTranscribeResponse,
} from '../learning/contracts/speech.ts'

export const courseGlossaryFixture: Glossary = {
  courseId: 'system-design-lb',
  revision: 1,
  dictRevision: 'lb-dict-v1',
  terms: [
    {
      canonical: 'load balancer',
      lessonIds: ['lb-health'],
      variants: ['लोड बैलेंसर', 'loadbalancer'],
      spokenHi: 'लोड बैलेंसर',
      pronunciationReviewed: false,
    },
    {
      canonical: 'Server A',
      lessonIds: ['lb-health'],
      variants: ['सर्वर ए', 'server a'],
      spokenHi: 'सर्वर ए',
      pronunciationReviewed: false,
    },
    {
      canonical: 'Server B',
      lessonIds: ['lb-health'],
      variants: ['सर्वर बी', 'server b'],
      spokenHi: 'सर्वर बी',
      pronunciationReviewed: false,
    },
    {
      canonical: 'health check',
      lessonIds: ['lb-health'],
      variants: ['हेल्थ चेक', 'healthcheck'],
      spokenHi: 'हेल्थ चेक',
      pronunciationReviewed: false,
    },
    {
      canonical: 'round robin',
      lessonIds: ['lb-health'],
      variants: ['राउंड रॉबिन'],
      spokenHi: 'राउंड रॉबिन',
      pronunciationReviewed: false,
    },
  ],
}

export const transcribeHinglishSuccessFixture: SpeechTranscribeResponse = {
  ok: true,
  transcript: 'Agar Server A down ho gaya toh kya hoga?',
  detectedLanguage: 'codemix',
  uncertain: false,
  matchedTerms: ['Server A'],
  durationSec: 3.4,
}

export const transcribeUncertainFixture: SpeechTranscribeResponse = {
  ok: true,
  transcript: 'Server A ya B down karo?',
  detectedLanguage: 'codemix',
  uncertain: true,
  matchedTerms: ['Server A', 'Server B'],
  durationSec: 2.8,
}

export const transcribeOversizedRejectedFixture: SpeechTranscribeResponse = {
  ok: false,
  code: 'AUDIO_TOO_LONG',
  fallback: 'typed_input',
}

export const synthesizeCacheHitFixture: SpeechSynthesizeResponse = {
  ok: true,
  audio: {
    delivery: 'url',
    audioUrl: '/audio/lb-health-v1-hi.wav',
    mimeType: 'audio/wav',
  },
  cacheHit: true,
  scope: 'public',
  dictRevision: 'lb-dict-v1',
  paidCalls: 0,
}

export const synthesizeInlineFreshFixture: SpeechSynthesizeResponse = {
  ok: true,
  audio: {
    delivery: 'inline',
    audioBase64: 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=',
    mimeType: 'audio/wav',
  },
  cacheHit: false,
  scope: 'private',
  dictRevision: 'lb-dict-v1',
  paidCalls: 1,
}

export const synthesizeVoicePausedFixture: SpeechSynthesizeResponse = {
  ok: false,
  code: 'VOICE_PAUSED_AT_80_CAP',
  fallback: 'device_voice',
}
