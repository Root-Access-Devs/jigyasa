import type { MentorRequest, MentorResponse } from '../learning/contracts/mentor.ts'

export const mentorRequestFixture: MentorRequest = {
  lessonId: 'lb-health',
  lessonRevision: 1,
  stepId: 'learn-failover',
  mode: 'learn',
  locale: 'hi',
  sceneRevision: 2,
  turnId: 'turn-1',
  question: 'Agar Server A down ho gaya toh kya hoga?',
  selectedNode: null,
  predictionPending: false,
  idempotencyKey: 'mentor-turn-1',
}

export const guidedChipMentorResponseFixture: MentorResponse = {
  ok: true,
  source: 'guided',
  turnId: 'turn-1',
  sceneRevision: 2,
  locale: 'hi',
  decision: 'respond',
  caption: 'चलिए Server A को ऑफ़लाइन करके देखते हैं। हेल्थ चेक से पहले सोचिए अगली रिक्वेस्ट कहाँ जाएगी।',
  blocks: [
    {
      kind: 'explanation',
      text: 'Server A ऑफ़लाइन होने के बाद भी लोड बैलेंसर को हेल्थ चेक के बाद ही पता चलता है।',
      referencedNode: 'A',
    },
  ],
  proposedAction: null,
}

/** Validated live mentor suggestion rendered with an explicit Apply button (after 11/12 gate passes). */
export const applyProposalMentorResponseFixture: MentorResponse = {
  ok: true,
  source: 'fixture',
  turnId: 'turn-2',
  sceneRevision: 2,
  locale: 'en',
  decision: 'propose_action',
  caption: 'Ready to simulate Server A going offline? Review and click Apply to update the diagram.',
  blocks: [
    {
      kind: 'canvasAction',
      requiresExplicitApply: true,
      proposal: {
        type: 'setAvailability',
        target: 'A',
        online: false,
        sceneRevision: 2,
        summary: 'Take Server A offline and pause before health check',
      },
    },
  ],
  proposedAction: {
    type: 'setAvailability',
    target: 'A',
    online: false,
    sceneRevision: 2,
    summary: 'Take Server A offline and pause before health check',
  },
}

/** Ambiguous learner request ("usko band karo") carries zero executable action arguments. */
export const clarifyMentorResponseFixture: MentorResponse = {
  ok: true,
  source: 'fixture',
  turnId: 'turn-3',
  sceneRevision: 2,
  locale: 'hi',
  decision: 'clarify',
  caption: 'आप किस सर्वर को ऑफ़लाइन करना चाहते हैं — Server A या Server B?',
  blocks: [
    {
      kind: 'clarification',
      question: 'कौन सा सर्वर ऑफ़लाइन करें?',
      choices: ['Server A', 'Server B'],
    },
  ],
  proposedAction: null,
}

export const unavailableMentorResponseFixture: MentorResponse = {
  ok: false,
  turnId: 'turn-4',
  code: 'UNAVAILABLE',
  fallback: 'guided',
}

/** Deliberately invalid raw payload: clarify decision carrying an executable proposedAction. */
export const invalidClarifyWithActionRaw = {
  ...clarifyMentorResponseFixture,
  proposedAction: applyProposalMentorResponseFixture.proposedAction,
}
