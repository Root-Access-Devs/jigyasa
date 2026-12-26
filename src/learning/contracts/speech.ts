import { z } from 'zod'
import { LabelSchema, ShortIdSchema, type Locale } from './common.ts'

export const MAX_AUDIO_DURATION_SEC = 15
export const MAX_COMPRESSED_AUDIO_BYTES = 512 * 1024 // 512 KB cap for 15 s WebM/Opus or MP4/AAC
export const MAX_WAV_AUDIO_BYTES = 2 * 1024 * 1024 // 2 MB cap for 15 s PCM WAV fixtures
export const MAX_AUDIO_BYTES = MAX_WAV_AUDIO_BYTES
export const MAX_TTS_CHARS = 300

export const ACCEPTED_AUDIO_MIMES = [
  'audio/webm',
  'audio/webm;codecs=opus',
  'audio/mp4',
  'audio/m4a',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
] as const

export const AcceptedAudioMimeSchema = z.enum(ACCEPTED_AUDIO_MIMES)
export type AcceptedAudioMime = z.infer<typeof AcceptedAudioMimeSchema>

export type DetectedAudioContainer = 'webm' | 'mp4' | 'wav' | null

/**
 * Pure server-side magic-byte check for browser MediaRecorder containers and WAV fixtures.
 * - WebM/Matroska: 0x1A 0x45 0xDF 0xA3 (EBML header)
 * - MP4/M4A:       'ftyp' at offset 4
 * - WAV:           'RIFF' at offset 0 and 'WAVE' at offset 8
 */
export function detectAudioContainer(bytes: Uint8Array): DetectedAudioContainer {
  if (bytes.byteLength < 12) return null
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return 'webm'
  }
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    return 'mp4'
  }
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45
  ) {
    return 'wav'
  }
  return null
}

/** Validates container magic bytes AND format-appropriate byte ceiling before Saaras dispatch. */
export function validateAudioPayload(bytes: Uint8Array): {
  ok: true
  container: Exclude<DetectedAudioContainer, null>
} | {
  ok: false
  code: 'UNSUPPORTED_MEDIA' | 'AUDIO_TOO_LARGE'
} {
  const container = detectAudioContainer(bytes)
  if (!container) return { ok: false, code: 'UNSUPPORTED_MEDIA' }
  const maxBytes = container === 'wav' ? MAX_WAV_AUDIO_BYTES : MAX_COMPRESSED_AUDIO_BYTES
  if (bytes.byteLength > maxBytes) return { ok: false, code: 'AUDIO_TOO_LARGE' }
  return { ok: true, container }
}

export const SpeechLanguageInputSchema = z.enum(['hi-IN', 'en-IN', 'unknown'])
export type SpeechLanguageInput = z.infer<typeof SpeechLanguageInputSchema>

export const TtsLanguageSchema = z.enum(['hi-IN', 'en-IN'])
export type TtsLanguage = z.infer<typeof TtsLanguageSchema>

export const VoiceTurnStateSchema = z.enum([
  'idle',
  'listening',
  'transcribing',
  'confirm_text',
  'waiting_reply',
  'ready',
  'speaking',
])
export type VoiceTurnState = z.infer<typeof VoiceTurnStateSchema>

export const GlossaryTermSchema = z.strictObject({
  canonical: z.string().trim().min(1).max(64),
  lessonIds: z.array(ShortIdSchema).min(1),
  variants: z.array(z.string().trim().min(1).max(64)),
  spokenHi: z.string().trim().min(1).max(64).optional(),
  pronunciationReviewed: z.boolean(),
})
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>

export const GlossarySchema = z.strictObject({
  courseId: ShortIdSchema,
  revision: z.number().int().positive(),
  dictRevision: ShortIdSchema,
  terms: z.array(GlossaryTermSchema).min(1).max(50),
})
export type Glossary = z.infer<typeof GlossarySchema>

export const SpeechTranscribeResponseSchema = z.discriminatedUnion('ok', [
  z.strictObject({
    ok: z.literal(true),
    transcript: z.string().trim().min(1).max(500),
    detectedLanguage: z.enum(['hi-IN', 'en-IN', 'codemix', 'unknown']),
    uncertain: z.boolean(),
    matchedTerms: z.array(z.string().trim().min(1).max(64)),
    durationSec: z.number().positive().max(MAX_AUDIO_DURATION_SEC),
  }),
  z.strictObject({
    ok: z.literal(false),
    code: z.enum([
      'AUTH_REQUIRED',
      'PAID_DISABLED',
      'QUOTA_EXCEEDED',
      'UNSUPPORTED_MEDIA',
      'AUDIO_TOO_LONG',
      'AUDIO_TOO_LARGE',
      'EMPTY_TRANSCRIPT',
      'UNAVAILABLE',
    ]),
    fallback: z.literal('typed_input'),
  }),
])
export type SpeechTranscribeResponse = z.infer<typeof SpeechTranscribeResponseSchema>

export const AudioCacheKeySchema = z.strictObject({
  text: z.string().trim().min(1).max(MAX_TTS_CHARS),
  model: z.literal('bulbul:v4-flash'),
  voice: ShortIdSchema,
  locale: TtsLanguageSchema,
  dictRevision: ShortIdSchema,
  scope: z.enum(['public', 'private']),
})
export type AudioCacheKey = z.infer<typeof AudioCacheKeySchema>

export const SpeechSynthesizeRequestSchema = z.strictObject({
  text: z.string().trim().min(1).max(MAX_TTS_CHARS),
  locale: TtsLanguageSchema,
  lessonId: ShortIdSchema,
  scriptRevision: ShortIdSchema,
  idempotencyKey: ShortIdSchema,
})
export type SpeechSynthesizeRequest = z.infer<typeof SpeechSynthesizeRequestSchema>

/**
 * Supports static public URLs (/audio/...) AND inline base64 payloads so #8 and #11
 * work on Netlify serverless functions with browser-memory replay cache and zero
 * dependency on #10 Supabase Storage.
 */
export const SpeechAudioPayloadSchema = z.discriminatedUnion('delivery', [
  z.strictObject({
    delivery: z.literal('url'),
    audioUrl: z.string().min(1),
    mimeType: z.enum(['audio/wav', 'audio/mpeg']),
  }),
  z.strictObject({
    delivery: z.literal('inline'),
    audioBase64: z.string().min(1),
    mimeType: z.enum(['audio/wav', 'audio/mpeg']),
  }),
])
export type SpeechAudioPayload = z.infer<typeof SpeechAudioPayloadSchema>

export const SpeechSynthesizeResponseSchema = z.discriminatedUnion('ok', [
  z.strictObject({
    ok: z.literal(true),
    audio: SpeechAudioPayloadSchema,
    cacheHit: z.boolean(),
    scope: z.enum(['public', 'private']),
    dictRevision: ShortIdSchema,
    paidCalls: z.number().int().min(0).max(1),
  }),
  z.strictObject({
    ok: z.literal(false),
    code: z.enum([
      'AUTH_REQUIRED',
      'PAID_DISABLED',
      'VOICE_PAUSED_AT_80_CAP',
      'QUOTA_EXCEEDED',
      'SCRIPT_TOO_LONG',
      'UNAVAILABLE',
    ]),
    fallback: z.enum(['device_voice', 'captions_only']),
  }),
])
export type SpeechSynthesizeResponse = z.infer<typeof SpeechSynthesizeResponseSchema>

/** 2-callback seam between Voice controls (#11) and Mentor (#6). */
export interface VoiceSubmitPayload {
  text: string
  locale: Locale
  source: 'voice' | 'typed'
  turnId: string
}

export interface SpeakCaptionPayload {
  text: string
  locale: TtsLanguage
  scriptRevision: string
  scope: 'public' | 'private'
  label?: z.infer<typeof LabelSchema>
}
