// Single server-only Sarvam HTTP transport.
// Never import from browser/client components and never expose a raw proxy route.

export type SarvamEndpoint = 'v2/chat/completions' | 'speech-to-text' | 'text-to-speech' | 'translate'

export interface SarvamUsage {
  inputTokens?: number
  cachedInputTokens?: number
  outputTokens?: number
  characters?: number
  audioSeconds?: number
}

export interface SarvamResponse<T = Record<string, unknown>> {
  data: T
  status: number
  ms: number
  requestId: string | null
  usage: SarvamUsage
}

export class SarvamTransportError extends Error {
  readonly code: 'MISSING_KEY' | 'HTTP_ERROR' | 'INVALID_JSON' | 'TIMEOUT' | 'NETWORK'
  readonly status?: number

  constructor(
    code: SarvamTransportError['code'],
    message: string,
    status?: number,
  ) {
    super(message)
    this.name = 'SarvamTransportError'
    this.code = code
    this.status = status
  }
}

export interface SarvamTransport {
  postJson<T = Record<string, unknown>>(endpoint: SarvamEndpoint, payload: Record<string, unknown>): Promise<SarvamResponse<T>>
  postMultipart<T = Record<string, unknown>>(endpoint: SarvamEndpoint, form: FormData): Promise<SarvamResponse<T>>
}

export function resolveSarvamKey(env: Record<string, string | undefined> = process.env): string {
  const key = (env.SARVAM_KEY || env.SARVAM_API_KEY || '').trim()
  if (!key) {
    throw new SarvamTransportError('MISSING_KEY', 'Server Sarvam API key is not configured')
  }
  return key
}

export function extractSarvamUsage(payload: unknown): SarvamUsage {
  if (!payload || typeof payload !== 'object') return {}
  const usage = (payload as { usage?: Record<string, unknown> }).usage
  if (!usage || typeof usage !== 'object') return {}
  const promptDetails = usage.prompt_tokens_details as Record<string, unknown> | undefined
  const cached =
    typeof promptDetails?.cached_tokens === 'number'
      ? promptDetails.cached_tokens
      : typeof usage.cached_tokens === 'number'
        ? usage.cached_tokens
        : undefined
  return {
    inputTokens: Number.isSafeInteger(usage.prompt_tokens) ? (usage.prompt_tokens as number) : undefined,
    cachedInputTokens: Number.isSafeInteger(cached) ? (cached as number) : undefined,
    outputTokens: Number.isSafeInteger(usage.completion_tokens) ? (usage.completion_tokens as number) : undefined,
  }
}

export function createSarvamTransport(options?: {
  apiKey?: string
  timeoutMs?: number
  fetchImpl?: typeof fetch
}): SarvamTransport {
  const timeoutMs = options?.timeoutMs ?? 30_000
  const fetchImpl = options?.fetchImpl ?? fetch

  async function dispatch<T>(endpoint: SarvamEndpoint, body: BodyInit, isMultipart: boolean): Promise<SarvamResponse<T>> {
    const key = options?.apiKey !== undefined ? options.apiKey.trim() : resolveSarvamKey()
    if (!key) {
      throw new SarvamTransportError('MISSING_KEY', 'Server Sarvam API key is not configured')
    }
    const start = Date.now()
    let response: Response
    try {
      response = await fetchImpl(`https://api.sarvam.ai/${endpoint}`, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          'api-subscription-key': key,
          ...(isMultipart ? {} : { 'content-type': 'application/json' }),
        },
        body,
      })
    } catch (err) {
      const name = err instanceof Error ? err.name : ''
      if (name === 'TimeoutError' || name === 'AbortError') {
        throw new SarvamTransportError('TIMEOUT', 'Provider request timed out')
      }
      throw new SarvamTransportError('NETWORK', 'Provider network request failed')
    }
    const ms = Date.now() - start
    const requestId = response.headers.get('x-request-id') ?? response.headers.get('request-id')
    if (!response.ok) {
      throw new SarvamTransportError('HTTP_ERROR', `Provider HTTP ${response.status}`, response.status)
    }
    let data: unknown
    try {
      data = await response.json()
    } catch {
      throw new SarvamTransportError('INVALID_JSON', 'Provider returned invalid JSON', response.status)
    }
    return {
      data: data as T,
      status: response.status,
      ms,
      requestId,
      usage: extractSarvamUsage(data),
    }
  }

  return {
    postJson: (endpoint, payload) => dispatch(endpoint, JSON.stringify(payload), false),
    postMultipart: (endpoint, form) => dispatch(endpoint, form, true),
  }
}
