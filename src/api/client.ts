import type {
  RepositoryIndexRequest,
  RepositoryIndexResponse,
  ChatAskRequest,
  ChatAskResponse,
  APIError,
} from '../types/api'

const BASE = (import.meta.env.VITE_API_BASE_URL as string) || 'http://127.0.0.1:8000'

async function request<T>(path: string, opts: RequestInit = {}) {
  const url = `${BASE}${path}`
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
