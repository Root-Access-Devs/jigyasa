import { z } from 'zod'
import type { BilingualText, Locale } from './common.ts'

export const TraceMessageKeySchema = z.enum([
  'trace.waiting',
  'trace.routed',
  'trace.failed_before_check',
  'trace.no_healthy_backend',
  'trace.server_offline_pending_check',
  'trace.server_online_pending_check',
  'trace.health_check_complete',
  'trace.node_added',
  'trace.edge_connected',
  'trace.edge_removed',
  'trace.edge_reversed',
  'trace.reset',
])
export type TraceMessageKey = z.infer<typeof TraceMessageKeySchema>

export const RejectionReasonKeySchema = z.enum([
  'reject.stale_revision',
  'reject.reversed_edge',
  'reject.duplicate_edge',
  'reject.self_link',
  'reject.unknown_node',
  'reject.node_already_present',
  'reject.node_not_present',
  'reject.edge_not_found',
  'reject.disallowed_in_mode',
  'reject.invalid_port',
  'reject.no_healthy_backend',
])
export type RejectionReasonKey = z.infer<typeof RejectionReasonKeySchema>

export const HintKeySchema = z.enum([
  'hint.draw.direction',
  'hint.draw.missing_client_link',
  'hint.draw.missing_server_b',
  'hint.draw.connect_server_b',
  'hint.draw.single_failure_replay',
  'hint.learn.check_eligible_pool',
  'hint.test.repair_before_check',
])
export type HintKey = z.infer<typeof HintKeySchema>

export type EngineMessageKey = TraceMessageKey | RejectionReasonKey | HintKey

export const ENGINE_MESSAGES: Record<EngineMessageKey, BilingualText> = {
  'trace.waiting': {
    en: 'Waiting for your first request.',
    hi: 'पहली रिक्वेस्ट की प्रतीक्षा है।',
  },
  'trace.routed': {
    en: 'Request {{count}} routed to {{target}}.',
    hi: 'रिक्वेस्ट {{count}} {{target}} पर भेजी गई।',
  },
  'trace.failed_before_check': {
    en: 'Request failed: {{target}} is offline, but the health check has not run yet.',
    hi: 'रिक्वेस्ट फेल हुई: {{target}} ऑफ़लाइन है, लेकिन हेल्थ चेक अभी नहीं चला है।',
  },
  'trace.no_healthy_backend': {
    en: 'No healthy backend available — request stopped.',
    hi: 'कोई स्वस्थ बैकएंड उपलब्ध नहीं — रिक्वेस्ट रुक गई।',
  },
  'trace.server_offline_pending_check': {
    en: '{{target}} is offline. Health check pending.',
    hi: '{{target}} ऑफ़लाइन है। हेल्थ चेक बाकी है।',
  },
  'trace.server_online_pending_check': {
    en: '{{target}} is back online. Run a health check to rejoin rotation.',
    hi: '{{target}} वापस ऑनलाइन है। रोटेशन में जुड़ने के लिए हेल्थ चेक चलाएँ।',
  },
  'trace.health_check_complete': {
    en: 'Health check complete. Eligible pool updated.',
    hi: 'हेल्थ चेक पूरा हुआ। योग्य सर्वर सूची अपडेट हो गई।',
  },
  'trace.node_added': {
    en: 'Added {{target}} to the diagram.',
    hi: 'डायग्राम में {{target}} जोड़ा गया।',
  },
  'trace.edge_connected': {
    en: 'Connected {{from}} → {{to}}.',
    hi: '{{from}} → {{to}} कनेक्ट किया गया।',
  },
  'trace.edge_removed': {
    en: 'Removed connection {{from}} → {{to}}.',
    hi: '{{from}} → {{to}} कनेक्शन हटाया गया।',
  },
  'trace.edge_reversed': {
    en: 'Reversed connection to {{from}} → {{to}}.',
    hi: 'कनेक्शन की दिशा {{from}} → {{to}} की गई।',
  },
  'trace.reset': {
    en: 'Diagram reset to its starting state.',
    hi: 'डायग्राम शुरुआती स्थिति पर रीसेट हो गया।',
  },
  'reject.stale_revision': {
    en: 'That update was for an older diagram state and was ignored.',
    hi: 'वह अपडेट पुराने डायग्राम स्टेट के लिए था, इसलिए अनदेखा किया गया।',
  },
  'reject.reversed_edge': {
    en: 'This connection points backward. Traffic flows Client → Load balancer → Server.',
    hi: 'यह कनेक्शन उल्टी दिशा में है। ट्रैफ़िक Client → Load balancer → Server की ओर जाता है।',
  },
  'reject.duplicate_edge': {
    en: 'These two components are already connected in that direction.',
    hi: 'ये दोनों कंपोनेंट इस दिशा में पहले से जुड़े हैं।',
  },
  'reject.self_link': {
    en: 'A component cannot connect to itself.',
    hi: 'कोई कंपोनेंट खुद से कनेक्ट नहीं हो सकता।',
  },
  'reject.unknown_node': {
    en: 'That component is not part of this diagram.',
    hi: 'यह कंपोनेंट इस डायग्राम का हिस्सा नहीं है।',
  },
  'reject.node_already_present': {
    en: 'Server B is already on the diagram.',
    hi: 'Server B पहले से डायग्राम में मौजूद है।',
  },
  'reject.node_not_present': {
    en: 'Add Server B from the palette before connecting it.',
    hi: 'कनेक्ट करने से पहले पैलेट से Server B जोड़ें।',
  },
  'reject.edge_not_found': {
    en: 'That connection does not exist on the diagram.',
    hi: 'यह कनेक्शन डायग्राम में मौजूद नहीं है।',
  },
  'reject.disallowed_in_mode': {
    en: 'That edit is not enabled in this step.',
    hi: 'यह बदलाव इस स्टेप में उपलब्ध नहीं है।',
  },
  'reject.invalid_port': {
    en: 'Connect an output port to an input port.',
    hi: 'आउटपुट पोर्ट को इनपुट पोर्ट से कनेक्ट करें।',
  },
  'reject.no_healthy_backend': {
    en: 'No healthy backend is connected and eligible to handle the request.',
    hi: 'रिक्वेस्ट संभालने के लिए कोई स्वस्थ और योग्य बैकएंड जुड़ा नहीं है।',
  },
  'hint.draw.direction': {
    en: 'Draw the arrow outward from Load balancer to the server (Load balancer → Server B).',
    hi: 'तीर को Load balancer से बाहर सर्वर की ओर जोड़ें (Load balancer → Server B)।',
  },
  'hint.draw.missing_client_link': {
    en: 'Connect Client → Load balancer so incoming traffic can reach the balancer.',
    hi: 'Client → Load balancer जोड़ें ताकि आने वाला ट्रैफ़िक बैलेंसर तक पहुँच सके।',
  },
  'hint.draw.missing_server_b': {
    en: 'Drag Server B from the palette (or use Add Server B) to add a backup backend.',
    hi: 'बैकअप सर्वर के लिए पैलेट से Server B खींचें (या Add Server B दबाएँ)।',
  },
  'hint.draw.connect_server_b': {
    en: 'Connect Load balancer → Server B so failover has a second healthy target.',
    hi: 'Load balancer → Server B जोड़ें ताकि फेलओवर के लिए दूसरा स्वस्थ सर्वर तैयार रहे।',
  },
  'hint.draw.single_failure_replay': {
    en: 'Verify that requests still succeed when either Server A or Server B goes offline alone.',
    hi: 'जाँचें कि अकेले Server A या Server B के ऑफ़लाइन होने पर भी रिक्वेस्ट सफल होती है।',
  },
  'hint.learn.check_eligible_pool': {
    en: 'Check which servers stay eligible after the health check removes the failed backend.',
    hi: 'देखें कि फेल सर्वर हटने के बाद हेल्थ चेक कौन से सर्वर योग्य छोड़ता है।',
  },
  'hint.test.repair_before_check': {
    en: 'Reconnect Load balancer → Server A, then run the health check before predicting.',
    hi: 'अनुमान लगाने से पहले Load balancer → Server A जोड़ें और हेल्थ चेक चलाएँ।',
  },
}

/** Formats a typed engine message key into English or Hindi, substituting {{param}} placeholders safely. */
export function formatEngineMessage(
  key: EngineMessageKey,
  locale: Locale,
  params?: Record<string, string | number>,
): string {
  let text = ENGINE_MESSAGES[key][locale]
  if (!params) return text
  for (const [name, value] of Object.entries(params)) {
    text = text.replaceAll(`{{${name}}}`, String(value))
  }
  return text
}
