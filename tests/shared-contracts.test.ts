import { describe, expect, test } from 'vitest'
import {
  ActionResultSchema,
  AffordabilitySummarySchema,
  AllowanceSummarySchema,
  API_ROUTES,
  APP_ROUTES,
  AuthSessionSchema,
  BilingualLessonSchema,
  CanvasIntentSchema,
  CatalogueSchema,
  CheckpointV1Schema,
  CourseSchema,
  detectAudioContainer,
  ENGINE_MESSAGES,
  ExpandedSectionSchema,
  ExpandSectionRequestSchema,
  ExpandSectionResponseSchema,
  formatEngineMessage,
  GlossarySchema,
  GraphSceneSchema,
  MAX_COMPRESSED_AUDIO_BYTES,
  MAX_WAV_AUDIO_BYTES,
  MentorRequestSchema,
  MentorResponseSchema,
  PlanCourseRequestSchema,
  PlanCourseResponseSchema,
  RepairRubricResultSchema,
  SpeechSynthesizeResponseSchema,
  SpeechTranscribeResponseSchema,
  toStrictJsonSchema,
  validateAudioPayload,
} from '../src/learning/contracts/index.ts'
import {
  applyProposalMentorResponseFixture,
  authenticatedSessionFixture,
  bilingualFailoverLessonFixture,
  catalogueFixture,
  clarifyMentorResponseFixture,
  courseGlossaryFixture,
  drawInitialSceneFixture,
  expandSectionRequestFixture,
  expandSectionResponseFixture,
  expiredSessionFixture,
  failedDrawRubricFixture,
  fixtureContentRepository,
  freshPlanRequestFixture,
  freshPlanResponseFixture,
  guestDraftCheckpointFixture,
  guestGradedCheckpointFixture,
  guestSessionFixture,
  guidedChipMentorResponseFixture,
  guidedOnlyAllowanceFixture,
  invalidClarifyWithActionRaw,
  learnInitialSceneFixture,
  mentorRequestFixture,
  normalAllowanceFixture,
  passedDrawRubricFixture,
  rejectedAnswerLeakExpandFixture,
  rejectedDuplicateEdgeResultFixture,
  rejectedReversedEdgeResultFixture,
  rejectedStaleRevisionResultFixture,
  rejectedTranslationIntegrityFixture,
  reviewedCourseFixture,
  reviewedMatchPlanRequestFixture,
  reviewedMatchPlanResponseFixture,
  synthesizeCacheHitFixture,
  synthesizeInlineFreshFixture,
  synthesizeVoicePausedFixture,
  testInitialSceneFixture,
  transcribeHinglishSuccessFixture,
  transcribeOversizedRejectedFixture,
  transcribeUncertainFixture,
  unavailableMentorResponseFixture,
  unsupportedRevisionCheckpointFixture,
  unverifiedAffordabilityFixture,
  validAddServerBIntentFixture,
  validConnectLbToBIntentFixture,
  verifiedAffordabilityFixture,
  voicePausedAllowanceFixture,
} from '../src/fixtures/index.ts'
import {
  createSarvamTransport,
  SarvamTransportError,
} from '../src/server/sarvam/transport.ts'
import {
  createDevEvalPolicy,
  failClosedPolicy,
  withPaidGate,
  type PaidGatePolicy,
} from '../src/server/policy/gateway.ts'
import { cn } from '../src/ui/cn.ts'

describe('C0 (S0.5) shared contracts, messages, repository & fixtures', () => {
  test('all catalogue, planner, and affordability fixtures satisfy strict schemas', () => {
    expect(CourseSchema.parse(reviewedCourseFixture).id).toBe('system-design-lb')
    expect(CatalogueSchema.parse(catalogueFixture).courses).toHaveLength(1)
    expect(AffordabilitySummarySchema.parse(unverifiedAffordabilityFixture).verified).toBe(false)
    expect(AffordabilitySummarySchema.parse(verifiedAffordabilityFixture).verified).toBe(true)

    expect(PlanCourseRequestSchema.parse(reviewedMatchPlanRequestFixture).minutes).toBe(10)
    expect(PlanCourseResponseSchema.parse(reviewedMatchPlanResponseFixture).ok).toBe(true)
    expect(PlanCourseRequestSchema.parse(freshPlanRequestFixture).locale).toBe('en')
    expect(PlanCourseResponseSchema.parse(freshPlanResponseFixture).ok).toBe(true)

    expect(ExpandSectionRequestSchema.parse(expandSectionRequestFixture).objectiveId).toBe('obj-cache-hit')
    const expanded = ExpandSectionResponseSchema.parse(expandSectionResponseFixture)
    expect(expanded.ok).toBe(true)
    if (expanded.ok) {
      expect(expanded.section.correctOptionId).toBe('cache')
      expect(expanded.section.hints.length).toBeGreaterThanOrEqual(1)
    }
    expect(ExpandSectionResponseSchema.parse(rejectedAnswerLeakExpandFixture).ok).toBe(false)
    expect(ExpandSectionResponseSchema.parse(rejectedTranslationIntegrityFixture).ok).toBe(false)

    // Reject expanded section whose correctOptionId is missing from options
    if (expandSectionResponseFixture.ok) {
      expect(
        ExpandedSectionSchema.safeParse({
          ...expandSectionResponseFixture.section,
          correctOptionId: 'nonexistent',
        }).success,
      ).toBe(false)
    }

    expect(APP_ROUTES.lesson('lb-health')).toBe('/lessons/lb-health')
    expect(API_ROUTES.mentorTurn).toBe('/api/mentor/turn')
  })

  test('bilingual engine message catalog covers every key in EN and HI with safe placeholder formatting', () => {
    const keys = Object.keys(ENGINE_MESSAGES) as (keyof typeof ENGINE_MESSAGES)[]
    expect(keys.length).toBeGreaterThanOrEqual(25)
    for (const key of keys) {
      expect(formatEngineMessage(key, 'en').length).toBeGreaterThan(0)
      expect(formatEngineMessage(key, 'hi').length).toBeGreaterThan(0)
    }
    expect(formatEngineMessage('trace.routed', 'en', { count: 2, target: 'Server B' })).toBe(
      'Request 2 routed to Server B.',
    )
    expect(formatEngineMessage('trace.routed', 'hi', { count: 2, target: 'Server B' })).toContain('Server B')
  })

  test('fixtureContentRepository resolves reviewed catalogue, lesson, glossary, and missing IDs', async () => {
    const cat = await fixtureContentRepository.getCatalogue()
    expect(cat.courses[0].id).toBe('system-design-lb')
    expect((await fixtureContentRepository.getCourse('system-design-lb'))?.revision).toBe(1)
    expect(await fixtureContentRepository.getCourse('missing-course')).toBeNull()
    expect((await fixtureContentRepository.getLesson('lb-health', 1))?.id).toBe('lb-health')
    expect(await fixtureContentRepository.getLesson('lb-health', 999)).toBeNull()
    expect((await fixtureContentRepository.getGlossary('system-design-lb'))?.dictRevision).toBe('lb-dict-v1')
  })

  test('all 4-node graph scenes, Draw palette intents, and rubric fixtures satisfy strict schemas', () => {
    expect(GraphSceneSchema.parse(learnInitialSceneFixture).nodes).toHaveLength(4)
    const draw = GraphSceneSchema.parse(drawInitialSceneFixture)
    expect(draw.nodes.find(n => n.id === 'B')?.present).toBe(false)
    expect(GraphSceneSchema.parse(testInitialSceneFixture).online.B).toBe(false)

    expect(CanvasIntentSchema.parse(validAddServerBIntentFixture).type).toBe('addNode')
    expect(CanvasIntentSchema.parse(validConnectLbToBIntentFixture).type).toBe('connectEdge')

    expect(ActionResultSchema.parse(rejectedReversedEdgeResultFixture).ok).toBe(false)
    expect(ActionResultSchema.parse(rejectedDuplicateEdgeResultFixture).ok).toBe(false)
    expect(ActionResultSchema.parse(rejectedStaleRevisionResultFixture).ok).toBe(false)

    expect(RepairRubricResultSchema.parse(passedDrawRubricFixture).score).toBe(3)
    expect(RepairRubricResultSchema.parse(failedDrawRubricFixture).firstUnmetHintKey).toBe(
      'hint.draw.missing_server_b',
    )
  })

  test('bilingual lesson and checkpoint fixtures parse cleanly and reject extra fields', () => {
    const lesson = BilingualLessonSchema.parse(bilingualFailoverLessonFixture)
    expect(lesson.steps.map(s => s.mode)).toEqual(['learn', 'draw', 'test'])
    expect(CheckpointV1Schema.parse(guestDraftCheckpointFixture).draftChoice).toBe('B')
    expect(CheckpointV1Schema.parse(guestGradedCheckpointFixture).firstResult).toBe('correct')
    expect(CheckpointV1Schema.parse(unsupportedRevisionCheckpointFixture).lessonRevision).toBe(999)

    expect(
      CheckpointV1Schema.safeParse({ ...guestDraftCheckpointFixture, micActive: true }).success,
    ).toBe(false)
  })

  test('mentor fixtures enforce argument-free clarify and explicit Apply proposals', () => {
    expect(MentorRequestSchema.parse(mentorRequestFixture).turnId).toBe('turn-1')
    expect(MentorResponseSchema.parse(guidedChipMentorResponseFixture).ok).toBe(true)
    expect(MentorResponseSchema.parse(applyProposalMentorResponseFixture).ok).toBe(true)
    expect(MentorResponseSchema.parse(clarifyMentorResponseFixture).ok).toBe(true)
    expect(MentorResponseSchema.parse(unavailableMentorResponseFixture).ok).toBe(false)

    expect(MentorResponseSchema.safeParse(invalidClarifyWithActionRaw).success).toBe(false)
  })

  test('speech contracts validate magic bytes, size caps, url & inline TTS delivery, and auth fixtures', () => {
    expect(GlossarySchema.parse(courseGlossaryFixture).terms.length).toBeGreaterThanOrEqual(5)
    expect(SpeechTranscribeResponseSchema.parse(transcribeHinglishSuccessFixture).ok).toBe(true)
    expect(SpeechTranscribeResponseSchema.parse(transcribeUncertainFixture).ok).toBe(true)
    expect(SpeechTranscribeResponseSchema.parse(transcribeOversizedRejectedFixture).ok).toBe(false)

    const urlTts = SpeechSynthesizeResponseSchema.parse(synthesizeCacheHitFixture)
    expect(urlTts.ok && urlTts.audio.delivery === 'url').toBe(true)
    const inlineTts = SpeechSynthesizeResponseSchema.parse(synthesizeInlineFreshFixture)
    expect(inlineTts.ok && inlineTts.audio.delivery === 'inline').toBe(true)
    expect(SpeechSynthesizeResponseSchema.parse(synthesizeVoicePausedFixture).ok).toBe(false)

    // Magic-byte container detection & byte ceilings
    const webm = new Uint8Array(16)
    webm.set([0x1a, 0x45, 0xdf, 0xa3])
    expect(detectAudioContainer(webm)).toBe('webm')
    expect(validateAudioPayload(webm)).toEqual({ ok: true, container: 'webm' })

    const bigWebm = new Uint8Array(MAX_COMPRESSED_AUDIO_BYTES + 1)
    bigWebm.set([0x1a, 0x45, 0xdf, 0xa3])
    expect(validateAudioPayload(bigWebm)).toEqual({ ok: false, code: 'AUDIO_TOO_LARGE' })

    const mp4 = new Uint8Array(16)
    mp4.set([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70])
    expect(detectAudioContainer(mp4)).toBe('mp4')
    expect(validateAudioPayload(mp4)).toEqual({ ok: true, container: 'mp4' })

    const wav = new Uint8Array(44)
    wav.set([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45])
    expect(detectAudioContainer(wav)).toBe('wav')
    expect(validateAudioPayload(wav)).toEqual({ ok: true, container: 'wav' })
    const bigWav = new Uint8Array(MAX_WAV_AUDIO_BYTES + 1)
    bigWav.set(wav)
    expect(validateAudioPayload(bigWav)).toEqual({ ok: false, code: 'AUDIO_TOO_LARGE' })

    const bogus = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    expect(validateAudioPayload(bogus)).toEqual({ ok: false, code: 'UNSUPPORTED_MEDIA' })

    expect(AuthSessionSchema.parse(guestSessionFixture).status).toBe('guest')
    expect(AuthSessionSchema.parse(authenticatedSessionFixture).status).toBe('authenticated')
    expect(AuthSessionSchema.parse(expiredSessionFixture).status).toBe('expired')
    expect(AllowanceSummarySchema.parse(normalAllowanceFixture).dailyCapInr).toBe(5)
    expect(AllowanceSummarySchema.parse(voicePausedAllowanceFixture).mode).toBe('voice_paused')
    expect(AllowanceSummarySchema.parse(guidedOnlyAllowanceFixture).mode).toBe('guided_only')
  })

  test('Zod 4 native toStrictJsonSchema and cn() Tailwind helper work as expected', () => {
    const schema = toStrictJsonSchema(PlanCourseRequestSchema)
    expect(schema.type).toBe('object')
    expect(schema.additionalProperties).toBe(false)
    expect(schema.required).toEqual(expect.arrayContaining(['goal', 'experience', 'minutes', 'locale']))
    expect(cn('px-2 py-1', 'px-4', false && 'hidden')).toBe('py-1 px-4')
  })
})

describe('C0 (S0.5) shared Sarvam transport, fail-closed gateway & CLI dev eval policy', () => {
  test('sarvamTransport extracts cached and uncached usage and never leaks key on error', async () => {
    const secret = 'sk-synthetic-secret-never-log'
    const transport = createSarvamTransport({
      apiKey: secret,
      fetchImpl: async (url, init) => {
        expect(url).toBe('https://api.sarvam.ai/v2/chat/completions')
        expect(init?.redirect).toBe('error')
        return Response.json(
          {
            choices: [{ message: { content: '{}' } }],
            usage: { prompt_tokens: 120, completion_tokens: 24, prompt_tokens_details: { cached_tokens: 80 } },
          },
          { headers: { 'x-request-id': 'req-123' } },
        )
      },
    })
    const res = await transport.postJson('v2/chat/completions', { model: 'sarvam-105b' })
    expect(res.requestId).toBe('req-123')
    expect(res.usage).toEqual({ inputTokens: 120, cachedInputTokens: 80, outputTokens: 24 })

    const bad = createSarvamTransport({
      apiKey: secret,
      fetchImpl: async () => new Response(`secret ${secret}`, { status: 429 }),
    })
    await expect(bad.postJson('v2/chat/completions', {})).rejects.toMatchObject({
      name: 'SarvamTransportError',
      code: 'HTTP_ERROR',
      status: 429,
      message: 'Provider HTTP 429',
    })
  })

  test('withPaidGate fails closed for guests, isolates private caches, and allows 0-call public cache hits', async () => {
    let providerCalls = 0
    let privateLookupCalls = 0

    const guestRes = await withPaidGate(
      {
        operation: 'mentor_turn',
        idempotencyKey: 'k1',
        estimatedMaxInr: 0.2,
        privateCacheLookup: async () => {
          privateLookupCalls++
          return 'private-secret'
        },
        execute: async () => {
          providerCalls++
          return { result: 'live' }
        },
      },
      failClosedPolicy,
    )
    expect(guestRes).toEqual({ ok: false, code: 'AUTH_REQUIRED', fallback: 'guided' })
    expect(providerCalls).toBe(0)
    expect(privateLookupCalls).toBe(0)

    const publicHit = await withPaidGate(
      {
        operation: 'speech_synthesize',
        idempotencyKey: 'k2',
        estimatedMaxInr: 0.5,
        publicCacheLookup: async () => 'public-wav',
        execute: async () => {
          providerCalls++
          return { result: 'live-wav' }
        },
      },
      failClosedPolicy,
    )
    expect(publicHit).toEqual({ ok: true, data: 'public-wav', cacheHit: true, paidCalls: 0 })
    expect(providerCalls).toBe(0)

    const reconciled: string[] = []
    const authPolicy: PaidGatePolicy = {
      verifySession: async () => authenticatedSessionFixture,
      reserveBudget: async () => ({ ok: true, reservationId: 'res-1' }),
      reconcile: async ({ status }) => {
        reconciled.push(status)
      },
    }
    await expect(
      withPaidGate(
        {
          operation: 'speech_transcribe',
          idempotencyKey: 'k3',
          estimatedMaxInr: 0.5,
          execute: async () => {
            throw new SarvamTransportError('TIMEOUT', 'Provider request timed out')
          },
        },
        authPolicy,
      ),
    ).rejects.toThrow(/timed out/)
    expect(reconciled).toEqual(['unknown_timeout'])
  })

  test('createDevEvalPolicy enforces production refusal, call/INR ceilings, and idempotency', async () => {
    expect(() => createDevEvalPolicy({ maxCalls: 2, maxInr: 1, nodeEnv: 'production' })).toThrow(
      /forbidden in production/,
    )

    const evalPolicy = createDevEvalPolicy({ maxCalls: 2, maxInr: 0.6, nodeEnv: 'test' })
    const r1 = await withPaidGate(
      {
        operation: 'mentor_turn',
        idempotencyKey: 'eval-1',
        estimatedMaxInr: 0.4,
        execute: async () => ({ result: 'ok-1' }),
      },
      evalPolicy,
    )
    expect(r1).toEqual({ ok: true, data: 'ok-1', cacheHit: false, paidCalls: 1 })

    // Duplicate idempotency key blocked with 0 extra provider calls
    const dup = await withPaidGate(
      {
        operation: 'mentor_turn',
        idempotencyKey: 'eval-1',
        estimatedMaxInr: 0.1,
        execute: async () => ({ result: 'should-not-run' }),
      },
      evalPolicy,
    )
    expect(dup).toEqual({ ok: false, code: 'IDEMPOTENCY_CONFLICT', fallback: 'guided' })

    // Exceeding INR ceiling (0.4 + 0.3 > 0.6) blocked before dispatch
    const overCap = await withPaidGate(
      {
        operation: 'mentor_turn',
        idempotencyKey: 'eval-2',
        estimatedMaxInr: 0.3,
        execute: async () => ({ result: 'should-not-run' }),
      },
      evalPolicy,
    )
    expect(overCap).toEqual({ ok: false, code: 'QUOTA_EXCEEDED', fallback: 'guided' })
    expect(evalPolicy.stats()).toEqual({ calls: 1, reservedInr: 0.4, settled: 1, failed: 0, timeouts: 0 })
  })
})
