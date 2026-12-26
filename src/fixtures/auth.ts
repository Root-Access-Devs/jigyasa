import type { AllowanceSummary, AuthSession } from '../learning/contracts/auth.ts'
import { unverifiedAffordabilityFixture } from './catalogue.ts'

export const guestSessionFixture: AuthSession = {
  status: 'guest',
}

export const authenticatedSessionFixture: AuthSession = {
  status: 'authenticated',
  userId: 'user-synthetic-1',
  displayName: 'Aarav Learner',
  provider: 'google',
}

export const expiredSessionFixture: AuthSession = {
  status: 'expired',
  reason: 'session_expired',
}

export const normalAllowanceFixture: AllowanceSummary = {
  signedIn: true,
  dailyCapInr: 5,
  spentInr: 0.45,
  remainingInr: 4.55,
  resetsAt: '2026-12-27T18:30:00.000Z',
  mode: 'normal',
  guestFreePath: true,
  affordability: unverifiedAffordabilityFixture,
}

export const voicePausedAllowanceFixture: AllowanceSummary = {
  ...normalAllowanceFixture,
  spentInr: 4.1,
  remainingInr: 0.9,
  mode: 'voice_paused',
}

export const guidedOnlyAllowanceFixture: AllowanceSummary = {
  ...normalAllowanceFixture,
  spentInr: 5,
  remainingInr: 0,
  mode: 'guided_only',
}
