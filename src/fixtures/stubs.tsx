'use client'

import { formatEngineMessage } from '../learning/contracts/messages.ts'
import type {
  AllowanceBannerProps,
  CanvasViewProps,
  MentorPanelProps,
  SignInGateProps,
  VoiceControlsProps,
} from '../learning/contracts/ui.ts'
import { cn } from '../ui/cn.ts'

/**
 * Drop-in mock stubs implementing the exact C0 React prop contracts (src/learning/contracts/ui.ts).
 * Krisha (#7, #11) and Antriksh (#5, #6, #10, #12) can render and E2E-test against these stubs
 * in parallel and swap in the real components via a one-line import change.
 */

export function MockCanvasStub({
  scene,
  mode,
  locale,
  nodeLabels,
  allowedIntents,
  lastTrace,
  lastRejection,
  onIntent,
}: CanvasViewProps) {
  const canSend = allowedIntents.includes('sendRequest')
  const canAddB = allowedIntents.includes('addNode') && !scene.nodes.find(n => n.id === 'B')?.present
  const canConnect = allowedIntents.includes('connectEdge')

  return (
    <section
      aria-label="Interactive canvas stub"
      data-testid="mock-canvas-stub"
      className={cn('rounded-card bg-canvas p-4 text-white')}
    >
      <div className="flex items-center justify-between text-xs uppercase tracking-wider text-highlight">
        <span>Canvas stub · {mode} · rev {scene.revision}</span>
        <button
          type="button"
          className="underline"
          onClick={() => onIntent({ type: 'reset', sceneRevision: scene.revision })}
        >
          Reset
        </button>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
        {scene.nodes.map(n => (
          <li key={n.id} className="rounded-control border border-white/20 px-3 py-2">
            <strong>{nodeLabels[n.id][locale]}</strong>{' '}
            <span className="opacity-80">{n.present ? 'present' : 'in palette'}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        {canSend && (
          <button
            type="button"
            className="rounded-control bg-accent px-3 py-2 text-sm text-white"
            onClick={() => onIntent({ type: 'sendRequest', sceneRevision: scene.revision })}
          >
            Send request
          </button>
        )}
        {canAddB && (
          <button
            type="button"
            className="rounded-control bg-accent px-3 py-2 text-sm text-white"
            onClick={() => onIntent({ type: 'addNode', sceneRevision: scene.revision, nodeId: 'B' })}
          >
            Add Server B
          </button>
        )}
        {canConnect && (
          <button
            type="button"
            className="rounded-control border border-white/30 px-3 py-2 text-sm text-white"
            onClick={() =>
              onIntent({ type: 'connectEdge', sceneRevision: scene.revision, from: 'lb', to: 'B' })
            }
          >
            Connect LB → B
          </button>
        )}
      </div>
      {lastTrace && (
        <p role="status" className="mt-3 font-mono text-xs text-highlight">
          {formatEngineMessage(lastTrace.messageKey, locale, lastTrace.params)}
        </p>
      )}
      {lastRejection && (
        <p role="alert" className="mt-2 text-xs text-offline">
          {formatEngineMessage(lastRejection.reasonKey, locale)}
          {lastRejection.hintKey ? ` ${formatEngineMessage(lastRejection.hintKey, locale)}` : ''}
        </p>
      )}
    </section>
  )
}

export function MockMentorStub({
  locale,
  scene,
  session,
  guidedPrompt,
  onApplyProposal,
  onSpeakCaption,
  onRequireAuth,
}: MentorPanelProps) {
  const caption =
    locale === 'hi'
      ? 'गाइडेड उदाहरण: Server A को ऑफ़लाइन करके फेलओवर देखें।'
      : 'Guided example: take Server A offline to observe failover.'
  return (
    <section
      aria-label="Mentor panel stub"
      data-testid="mock-mentor-stub"
      className="rounded-card border border-border bg-surface p-4 text-ink"
    >
      <p className="text-sm text-ink-muted">{caption}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {guidedPrompt && (
          <button
            type="button"
            className="rounded-control bg-accent px-3 py-2 text-sm text-white"
            onClick={() =>
              onApplyProposal({
                type: 'setAvailability',
                target: 'A',
                online: false,
                sceneRevision: scene.revision,
                summary: guidedPrompt[locale],
              })
            }
          >
            {guidedPrompt[locale]}
          </button>
        )}
        <button
          type="button"
          className="rounded-control border border-border px-3 py-2 text-sm"
          onClick={() =>
            onSpeakCaption({
              text: caption,
              locale: locale === 'hi' ? 'hi-IN' : 'en-IN',
              scriptRevision: 'stub-v1',
              scope: 'public',
            })
          }
        >
          Listen
        </button>
        {session.status !== 'authenticated' && (
          <button
            type="button"
            className="rounded-control border border-border px-3 py-2 text-sm"
            onClick={() => onRequireAuth('Ask a custom question')}
          >
            Ask custom question
          </button>
        )}
      </div>
    </section>
  )
}

export function MockVoiceStub({
  locale,
  state,
  onLocaleChange,
  onSubmitQuestion,
}: VoiceControlsProps) {
  return (
    <div
      data-testid="mock-voice-stub"
      className="flex flex-wrap items-center gap-2 rounded-control border border-border bg-surface p-3 text-sm"
    >
      <span>Voice state: {state}</span>
      <button
        type="button"
        className="rounded-control border border-border px-3 py-1"
        onClick={() => onLocaleChange(locale === 'en' ? 'hi' : 'en')}
      >
        Switch to {locale === 'en' ? 'Hindi' : 'English'}
      </button>
      <button
        type="button"
        className="rounded-control bg-accent px-3 py-1 text-white"
        onClick={() =>
          onSubmitQuestion({
            text: 'Agar Server A down ho gaya toh?',
            locale,
            source: 'typed',
            turnId: 'stub-turn-1',
          })
        }
      >
        Submit sample question
      </button>
    </div>
  )
}

export function MockSignInStub({
  open,
  reason,
  unsentDraftPreview,
  onCancel,
  onContinueFree,
}: SignInGateProps) {
  if (!open) return null
  return (
    <div
      role="dialog"
      aria-label="Sign in required"
      data-testid="mock-signin-stub"
      className="rounded-card border border-border bg-surface p-4 text-ink"
    >
      <p className="font-semibold">Sign in to continue: {reason}</p>
      {unsentDraftPreview && (
        <p className="mt-1 text-xs text-ink-muted">Draft preserved: {unsentDraftPreview}</p>
      )}
      <div className="mt-3 flex gap-2">
        <button type="button" className="rounded-control border border-border px-3 py-2" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="rounded-control bg-accent px-3 py-2 text-white" onClick={onContinueFree}>
          Continue free lesson
        </button>
      </div>
    </div>
  )
}

export function MockAllowanceStub({ allowance, onSignInClick }: AllowanceBannerProps) {
  return (
    <div
      data-testid="mock-allowance-stub"
      className="flex items-center justify-between rounded-control border border-border bg-surface-muted px-3 py-2 text-xs text-ink"
    >
      <span>
        {allowance.signedIn
          ? `Allowance mode: ${allowance.mode} · Remaining: ₹${allowance.remainingInr.toFixed(2)}`
          : 'Free guest mode · 0 paid calls'}
      </span>
      {!allowance.signedIn && onSignInClick && (
        <button type="button" className="underline" onClick={onSignInClick}>
          Sign in
        </button>
      )}
    </div>
  )
}
