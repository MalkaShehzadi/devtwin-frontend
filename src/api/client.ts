import type {
  RepositoryIndexRequest,
  RepositoryIndexResponse,
  RepositorySummary,
  ChatAskRequest,
  ChatAskResponse,
  ConversationDetail,
  ConversationSummary,
  APIError,
} from '../types/api'

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string) || 'http://127.0.0.1:8000'

type TokenProvider = () => Promise<string | null>

let tokenProvider: TokenProvider | undefined

export function configureAuthTokenProvider(provider: TokenProvider) {
  tokenProvider = provider
}

export function clearAuthTokenProvider() {
  tokenProvider = undefined
}

type RequestError = Error & {
  status: number
  body?: APIError
}

async function request<T>(path: string, opts: RequestInit = {}) {
  const url = `${API_BASE_URL}${path}`
  try {
    const token = tokenProvider ? await tokenProvider() : null
    const headers = new Headers(opts.headers)

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }

    const res = await fetch(url, {
      ...opts,
      headers,
    })
    if (!res.ok) {
      let body: APIError | undefined = undefined
      try {
        body = await res.json()
      } catch {
        // The backend may return a non-JSON error response.
      }
      const err = new Error(body?.detail || `HTTP ${res.status}`) as RequestError
      err.status = res.status
      err.body = body
      throw err
    }
    const data = await res.json()
    return data as T
  } catch (e: unknown) {
    if (e instanceof TypeError) {
      const err = new Error('Network error') as RequestError
      err.status = 0
      throw err
    }
    throw e
  }
}

export async function checkBackendHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, { signal })
    return response.ok
  } catch {
    return false
  }
}

export async function listRepositories(): Promise<RepositorySummary[]> {
  return request<RepositorySummary[]>('/repositories')
}

export async function indexRepository(
  payload: RepositoryIndexRequest,
): Promise<RepositoryIndexResponse> {
  return request<RepositoryIndexResponse>('/repositories/index', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function chatAsk(
  payload: ChatAskRequest,
): Promise<ChatAskResponse> {
  return request<ChatAskResponse>('/chat/ask', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function listConversations(
  repositoryId?: string,
): Promise<ConversationSummary[]> {
  const query = repositoryId
    ? `?${new URLSearchParams({ repository_id: repositoryId })}`
    : ''
  return request<ConversationSummary[]>(`/conversations${query}`)
}

export async function getConversation(
  conversationId: string,
): Promise<ConversationDetail> {
  return request<ConversationDetail>(
    `/conversations/${encodeURIComponent(conversationId)}`,
  )
}
