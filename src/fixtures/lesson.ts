import type { BilingualLesson, CheckpointV1 } from '../learning/contracts/lesson.ts'
import {
  drawInitialSceneFixture,
  learnInitialSceneFixture,
  testInitialSceneFixture,
} from './graph.ts'

export const bilingualFailoverLessonFixture: BilingualLesson = {
  schemaVersion: 1,
  id: 'lb-health',
  revision: 1,
  courseId: 'system-design-lb',
  activityId: 'network-failover',
  title: {
    en: 'Load balancing',
    hi: 'लोड बैलेंसिंग',
  },
  goal: {
    en: 'Predict how a load balancer responds when a server fails, then add and connect a backup server.',
    hi: 'अनुमान लगाएँ कि सर्वर बंद होने पर लोड बैलेंसर क्या करता है, फिर बैकअप सर्वर जोड़ें और कनेक्ट करें।',
  },
  assumptions: {
    en: 'Simplified model: immediate health checks, no automatic retries, and no sticky sessions.',
    hi: 'सरल मॉडल: तुरंत हेल्थ चेक, कोई ऑटोमैटिक रीट्राई नहीं, और कोई स्टिकी सेशन नहीं।',
  },
  nodeLabels: {
    client: { en: 'Client', hi: 'क्लाइंट (Client)' },
    lb: { en: 'Load balancer', hi: 'लोड बैलेंसर (LB)' },
    A: { en: 'Server A', hi: 'Server A' },
    B: { en: 'Server B', hi: 'Server B' },
  },
  terms: ['load balancer', 'Server A', 'Server B', 'health check', 'round robin'],
  steps: [
    {
      id: 'learn-failover',
      mode: 'learn',
      title: {
        en: 'Learn · Health checks & failover',
        hi: 'सीखें · हेल्थ चेक और फेलओवर',
      },
      instruction: {
        en: 'Send two requests to observe round-robin routing, then take Server A offline and predict the next route.',
        hi: 'राउंड-रॉबिन रूटिंग देखने के लिए दो रिक्वेस्ट भेजें, फिर Server A को ऑफ़लाइन करें और अगली रूट का अनुमान लगाएँ।',
      },
      initialScene: learnInitialSceneFixture,
      allowedIntents: ['sendRequest', 'setAvailability', 'checkHealth', 'reset'],
      guidedPrompt: {
        en: 'What if Server A fails?',
        hi: 'अगर Server A बंद हो जाए तो क्या होगा?',
      },
      prediction: {
        id: 'after-a-down',
        question: {
          en: 'Which server gets the next request after the health check?',
          hi: 'हेल्थ चेक के बाद अगली रिक्वेस्ट किस सर्वर पर जाएगी?',
        },
        options: [
          { id: 'A', label: { en: 'Server A', hi: 'Server A' } },
          { id: 'B', label: { en: 'Server B', hi: 'Server B' } },
          { id: 'none', label: { en: 'Neither', hi: 'कोई नहीं' } },
        ],
        correct: 'B',
        explanation: {
          en: 'The health check removes Server A from rotation. Server B is still healthy, so traffic routes to Server B.',
          hi: 'हेल्थ चेक Server A को रोटेशन से हटा देता है। Server B स्वस्थ है, इसलिए अगली रिक्वेस्ट Server B पर जाती है।',
        },
      },
      hints: [
        {
          id: 'learn-hint-1',
          level: 'first_error',
          text: {
            en: 'Check which backends remain eligible after the health check runs.',
            hi: 'देखें कि हेल्थ चेक चलने के बाद कौन से सर्वर योग्य (eligible) बचे हैं।',
          },
        },
        {
          id: 'learn-hint-2',
          level: 'second_error',
          text: {
            en: 'Replay two requests first: Server A is offline, so once detected, only one healthy backend remains.',
            hi: 'पहले दो रिक्वेस्ट रिप्ले करें: Server A ऑफ़लाइन है, इसलिए जाँच के बाद केवल एक स्वस्थ सर्वर बचता है।',
          },
        },
      ],
    },
    {
      id: 'draw-backup',
      mode: 'draw',
      title: {
        en: 'Draw · Add a backup server',
        hi: 'बनाएँ · बैकअप सर्वर जोड़ें',
      },
      instruction: {
        en: 'Add Server B from the palette, connect the load balancer to Server B, and verify both failure replays.',
        hi: 'पैलेट से Server B जोड़ें, लोड बैलेंसर को Server B से कनेक्ट करें, और दोनों फेलओवर रिप्ले जाँचें।',
      },
      initialScene: drawInitialSceneFixture,
      allowedIntents: ['addNode', 'connectEdge', 'removeEdge', 'reverseEdge', 'sendRequest', 'checkHealth', 'reset'],
      hints: [
        {
          id: 'draw-hint-missing',
          level: 'draw_missing_server',
          text: {
            en: 'Drag Server B from the palette (or use Add Server B) so the load balancer has two backends.',
            hi: 'पैलेट से Server B खींचें (या Add Server B दबाएँ) ताकि लोड बैलेंसर के पास दो सर्वर हों।',
          },
        },
        {
          id: 'draw-hint-direction',
          level: 'draw_direction',
          text: {
            en: 'Traffic flows outward from the load balancer to the server (Load balancer → Server B).',
            hi: 'ट्रैफ़िक लोड बैलेंसर से सर्वर की ओर जाता है (Load balancer → Server B)।',
          },
        },
      ],
    },
    {
      id: 'test-transfer',
      mode: 'test',
      title: {
        en: 'Test · Repair and predict',
        hi: 'जाँच · मरम्मत करें और अनुमान लगाएँ',
      },
      instruction: {
        en: 'Server B is failing and the link to Server A is missing. Repair the connection, run a health check, and predict where the next request goes.',
        hi: 'Server B फेल हो रहा है और Server A का लिंक गायब है। कनेक्शन जोड़ें, हेल्थ चेक चलाएँ और अगली रिक्वेस्ट का अनुमान लगाएँ।',
      },
      initialScene: testInitialSceneFixture,
      allowedIntents: ['connectEdge', 'removeEdge', 'reverseEdge', 'checkHealth', 'sendRequest', 'reset'],
      prediction: {
        id: 'after-b-down-repair',
        question: {
          en: 'After repairing the link and running the health check, which server receives the next request?',
          hi: 'लिंक जोड़ने और हेल्थ चेक चलाने के बाद अगली रिक्वेस्ट किस सर्वर पर जाएगी?',
        },
        options: [
          { id: 'A', label: { en: 'Server A', hi: 'Server A' } },
          { id: 'B', label: { en: 'Server B', hi: 'Server B' } },
          { id: 'none', label: { en: 'Neither', hi: 'कोई नहीं' } },
        ],
        correct: 'A',
        explanation: {
          en: 'Server B fails the health check, and the restored link lets the load balancer route the request to healthy Server A.',
          hi: 'Server B हेल्थ चेक में फेल होता है, और जुड़ा हुआ लिंक लोड बैलेंसर को स्वस्थ Server A पर रिक्वेस्ट भेजने देता है।',
        },
      },
      hints: [
        {
          id: 'test-hint-1',
          level: 'first_error',
          text: {
            en: 'Ensure Load balancer → Server A is connected before checking health.',
            hi: 'हेल्थ चेक से पहले सुनिश्चित करें कि Load balancer → Server A जुड़ा है।',
          },
        },
      ],
    },
  ],
}

export const guestDraftCheckpointFixture: CheckpointV1 = {
  schemaVersion: 1,
  courseId: 'system-design-lb',
  courseRevision: 1,
  lessonId: 'lb-health',
  lessonRevision: 1,
  locale: 'en',
  activeStepId: 'learn-failover',
  scene: {
    ...learnInitialSceneFixture,
    revision: 3,
    online: { A: false, B: true },
    eligible: { A: true, B: true },
    counts: { A: 1, B: 1 },
  },
  draftChoice: 'B',
  attempts: [],
  firstResult: null,
  hintsUsed: 0,
  completedStepIds: [],
  checkpointVersion: 2,
  updatedAt: '2026-12-26T16:00:00.000Z',
}

export const guestGradedCheckpointFixture: CheckpointV1 = {
  ...guestDraftCheckpointFixture,
  attempts: [
    {
      attemptId: 'att-1',
      stepId: 'learn-failover',
      choice: 'B',
      correct: true,
      submittedAt: '2026-12-26T16:01:00.000Z',
      priorAttemptId: null,
    },
  ],
  firstResult: 'correct',
  completedStepIds: ['learn-failover'],
  checkpointVersion: 3,
  updatedAt: '2026-12-26T16:01:00.000Z',
}

export const unsupportedRevisionCheckpointFixture: CheckpointV1 = {
  ...guestDraftCheckpointFixture,
  lessonRevision: 999,
  checkpointVersion: 4,
}

/** Valid JSON structure, deliberately wrong answer key for semantic validator tests (#4). */
export const invalidWrongKeyLessonFixture: BilingualLesson = {
  ...bilingualFailoverLessonFixture,
  steps: [
    {
      ...bilingualFailoverLessonFixture.steps[0],
      prediction: {
        ...bilingualFailoverLessonFixture.steps[0].prediction!,
        correct: 'A',
      },
    },
    ...bilingualFailoverLessonFixture.steps.slice(1),
  ],
}
