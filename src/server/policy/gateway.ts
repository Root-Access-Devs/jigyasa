import type {
  AuthSession,
  PaidGateErrorCode,
  PaidOperation,
} from '../../learning/contracts/auth.ts'
import type { SarvamUsage } from '../sarvam/transport.ts'

export interface PaidGateRequest<TResult> {
  operation: PaidOperation
  idempotencyKey: string
  estimatedMaxInr: number
  /** Reviewed, non-personal public cache checked before auth (0 paid calls on hit). */
  publicCacheLookup?: () => Promise<TResult | null>
  /** Owner-scoped private cache checked ONLY after server-verified identity passes (0 paid calls on hit). */
  privateCacheLookup?: (ctx: { userId: string }) => Promise<TResult | null>
  /** Executes the underlying server-only Sarvam call only after auth & budget checks pass. */
  execute: (ctx: { userId: string }) => Promise<{ result: TResult; usage?: SarvamUsage }>
}

export type PaidGateResult<TResult> =
  | { ok: true; data: TResult; cacheHit: boolean; paidCalls: 0 | 1 }
  | { ok: false; code: PaidGateErrorCode; fallback: 'guided' | 'device_voice' | 'typed_input' }

export interface PaidGatePolicy {
  verifySession(): Promise<AuthSession>
  reserveBudget(input: {
    userId: string
    operation: PaidOperation
    idempotencyKey: string
    estimatedMaxInr: number
  }): Promise<{ ok: true; reservationId: string } | { ok: false; code: PaidGateErrorCode }>
  reconcile(input: {
    reservationId: string
    status: 'settled' | 'failed' | 'unknown_timeout'
    usage?: SarvamUsage
  }): Promise<void>
}

function defaultFallback(operation: PaidOperation): 'guided' | 'device_voice' | 'typed_input' {
  if (operation === 'speech_synthesize') return 'device_voice'
  if (operation === 'speech_transcribe') return 'typed_input'
  return 'guided'
}

/**
 * Default S0.5 fail-closed policy for all HTTP /api/* routes until #12 activates
 * Supabase Auth + atomic Postgres quota reservations.
 */
export const failClosedPolicy: PaidGatePolicy = {
  async verifySession() {
    return { status: 'guest' }
  },
  async reserveBudget() {
    return { ok: false, code: 'PAID_DISABLED' }
  },
  async reconcile() {
    // No-op in fail-closed mode.
  },
}

export interface DevEvalPolicy extends PaidGatePolicy {
  stats(): { calls: number; reservedInr: number; settled: number; failed: number; timeouts: number }
}

/**
 * Bounded in-memory policy strictly for opt-in CLI `--live` evaluation scripts
 * (#6 mentor holdout, #8 consenting speech eval, #9 planner live check) before #12 lands.
 * Refuses to construct when NODE_ENV === 'production' and must never be wired into HTTP routes.
 */
export function createDevEvalPolicy(options: {
  maxCalls: number
  maxInr: number
  userId?: string
  nodeEnv?: string
}): DevEvalPolicy {
  const env = options.nodeEnv ?? process.env.NODE_ENV
  if (env === 'production') {
    throw new Error('createDevEvalPolicy is forbidden in production environments')
  }
  if (!Number.isInteger(options.maxCalls) || options.maxCalls <= 0 || options.maxInr <= 0) {
    throw new Error('createDevEvalPolicy requires positive maxCalls and maxInr limits')
  }

  let calls = 0
  let reservedInr = 0
  let settled = 0
  let failed = 0
  let timeouts = 0
  const seenKeys = new Map<string, string>()

  return {
    stats: () => ({ calls, reservedInr, settled, failed, timeouts }),
    async verifySession() {
      return {
        status: 'authenticated',
        userId: options.userId ?? 'dev-eval-cli',
        displayName: 'Dev Eval CLI',
        provider: 'google',
      }
    },
    async reserveBudget(input) {
      if (seenKeys.has(input.idempotencyKey)) {
        return { ok: false, code: 'IDEMPOTENCY_CONFLICT' }
      }
      if (calls + 1 > options.maxCalls || reservedInr + input.estimatedMaxInr > options.maxInr) {
        return { ok: false, code: 'QUOTA_EXCEEDED' }
      }
      calls += 1
      reservedInr = Number((reservedInr + input.estimatedMaxInr).toFixed(6))
      const reservationId = `eval-${calls}`
      seenKeys.set(input.idempotencyKey, reservationId)
      return { ok: true, reservationId }
    },
    async reconcile(input) {
      if (input.status === 'settled') settled += 1
      else if (input.status === 'unknown_timeout') timeouts += 1
      else failed += 1
    },
  }
}

/**
 * Single server-side paid operation boundary used by #6 (Mentor), #8 (Speech),
 * and #9 (Course Planner). #12 supplies the real Postgres policy without changing callers.
 */
export async function withPaidGate<TResult>(
  request: PaidGateRequest<TResult>,
  policy: PaidGatePolicy = failClosedPolicy,
): Promise<PaidGateResult<TResult>> {
  const fallback = defaultFallback(request.operation)

  if (request.publicCacheLookup) {
    const cached = await request.publicCacheLookup()
    if (cached !== null) {
      return { ok: true, data: cached, cacheHit: true, paidCalls: 0 }
    }
  }

  let session: AuthSession
  try {
    session = await policy.verifySession()
  } catch {
    return { ok: false, code: 'BUDGET_STORE_UNAVAILABLE', fallback }
  }

  if (session.status === 'guest') {
    return { ok: false, code: 'AUTH_REQUIRED', fallback }
  }
  if (session.status === 'expired') {
    return { ok: false, code: 'SESSION_EXPIRED', fallback }
  }

  if (request.privateCacheLookup) {
    const privateHit = await request.privateCacheLookup({ userId: session.userId })
    if (privateHit !== null) {
      return { ok: true, data: privateHit, cacheHit: true, paidCalls: 0 }
    }
  }

  const reservation = await policy.reserveBudget({
    userId: session.userId,
    operation: request.operation,
    idempotencyKey: request.idempotencyKey,
    estimatedMaxInr: request.estimatedMaxInr,
  })
  if (!reservation.ok) {
    return { ok: false, code: reservation.code, fallback }
  }

  try {
    const { result, usage } = await request.execute({ userId: session.userId })
    await policy.reconcile({ reservationId: reservation.reservationId, status: 'settled', usage })
    return { ok: true, data: result, cacheHit: false, paidCalls: 1 }
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'SarvamTransportError' &&
      (err as { code?: string }).code === 'TIMEOUT'
    await policy.reconcile({
      reservationId: reservation.reservationId,
      status: isTimeout ? 'unknown_timeout' : 'failed',
    })
    throw err
  }
}
