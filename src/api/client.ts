import type {
  RepositoryIndexRequest,
  RepositoryIndexResponse,
  ChatAskRequest,
  ChatAskResponse,
  ConversationDetail,
  ConversationSummary,
  APIError,
} from '../types/api'

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string) || 'http://127.0.0.1:8000'

async function request<T>(path: string, opts: RequestInit = {}) {
  const url = `${API_BASE_URL}${path}`
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...opts,
    })
    if (!res.ok) {
      let body: APIError | undefined = undefined
      try {
        body = await res.json()
      } catch (_) {}
      const err: any = new Error(body?.detail || `HTTP ${res.status}`)
      err.status = res.status
      err.body = body
      throw err
    }
    const data = await res.json()
    return data as T
  } catch (e: any) {
    if (e instanceof TypeError) {
      const err: any = new Error('Network error')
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
