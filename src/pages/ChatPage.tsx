import { useState, useRef } from 'react'
import { chatAsk } from '../api/client'
import type {
  ChatAskRequest,
  ChatAskResponse,
  ConversationDetail,
  RepositoryIndexResponse,
  SourceItem,
} from '../types/api'
import { ChatMessage } from '../components/ChatMessage'
import type { LocalSettings } from '../utils/settingsStorage'

function repositoryLabel(repository: RepositoryIndexResponse) {
  try {
    const url = new URL(repository.repository_url)
    const path = url.pathname.replace(/^\/+|\/+$/g, '').replace(/\.git$/, '')
    return path || repository.repository_id
  } catch {
    return repository.repository_url || repository.repository_id
  }
}

function errorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object' || !('status' in error)) return undefined
  return typeof error.status === 'number' ? error.status : undefined
}

export default function ChatPage({
  repositories,
  selectedRepositoryId,
  onChangeRepository,
  initialConversation,
  settings,
}: {
  repositories: RepositoryIndexResponse[]
  selectedRepositoryId?: string
  onChangeRepository: (repositoryId: string | undefined) => void
  initialConversation?: ConversationDetail
  settings: LocalSettings
}) {
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversation?.conversation_id,
  )
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; sources?: SourceItem[] }[]>(
    () => initialConversation?.messages.map((message) => ({
      role: message.role,
      text: message.content,
    })) ?? [],
  )
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const selectedRepository = repositories.find(
    (repository) => repository.repository_id === selectedRepositoryId,
  )

  function resetConversation() {
    setConversationId(undefined)
    setMessages([])
  }

  async function sendQuestion(q: string) {
    setError(null)
    const userMsg = { role: 'user' as const, text: q }
    setMessages((m) => [...m, userMsg])
    setLoading(true)
    try {
      const payload: ChatAskRequest = {
        repository_id: selectedRepositoryId,
        question: q,
        conversation_id: conversationId,
        top_k: settings.defaultSourceCount,
      }
      const resp: ChatAskResponse = await chatAsk(payload)
      setConversationId(resp.conversation_id || conversationId)
      setMessages((m) => [...m, { role: 'assistant', text: resp.answer || '', sources: resp.sources }])
    } catch (err: unknown) {
      const status = errorStatus(err)
      if (status === 0) setError('Unable to reach the DevTwin backend.')
      else if (status === 404) setError('No relevant repository context was found for this question.')
      else if (status === 409) setError('This conversation belongs to another repository. Start a new conversation.')
      else if (status === 422) setError('The chat request is invalid.')
      else if (status === 500) setError('The chat service is not configured correctly.')
      else if (status === 503) setError('The chat service is temporarily unavailable.')
      else setError('An unexpected chat error occurred.')
    } finally {
      setLoading(false)
    }
  }

  function onSubmit(e?: React.FormEvent) {
    e?.preventDefault()
    if (!input.trim()) return
    if (!selectedRepositoryId) {
      setError('Select or index a repository first.')
      return
    }
    sendQuestion(input.trim())
    setInput('')
    inputRef.current?.focus()
  }

  function handleRepoChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const v = e.target.value
    onChangeRepository(v || undefined)
    resetConversation()
  }

  return (
    <div className="page chat">
      <div className="chat-header card">
        <div className="repo-select">
          <label className="label">Repository</label>
          <div className="select-wrap">
            <select value={selectedRepositoryId ?? ''} onChange={handleRepoChange} aria-label="Select repository">
              <option value="">-- select repository --</option>
              {repositories.map((r) => (
                <option key={r.repository_id} value={r.repository_id}>
                  {repositoryLabel(r)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="chat-actions">
          <button className="btn ghost" onClick={resetConversation}>New Conversation</button>
        </div>
      </div>

      {selectedRepository?.status === 'history-only' && (
        <div className="repository-warning">
          This repository was restored from conversation history. Indexing may still be required before continuing if its search data is no longer available.
        </div>
      )}

      <div className="chat-body">
        <div className="messages" role="log" aria-live="polite">
          {messages.length === 0 ? (
            <div className="empty-state card">
              <h3>Welcome to DevTwin</h3>
              {!selectedRepositoryId ? (
                <p>Select or index a repository first.</p>
              ) : (
                <>
                  <p>Ask questions about your code and I'll search the indexed repository.</p>
                  <p className="examples">Try: <code>How does authentication work?</code> or <code>Where is the data model defined?</code></p>
                </>
              )}
            </div>
          ) : (
            messages.map((m, i) => (
              <ChatMessage key={i} role={m.role} text={m.text} sources={m.sources} settings={settings} />
            ))
          )}
        </div>
      </div>

      <form className="chat-input card" onSubmit={onSubmit} aria-label="Send message">
        <input
          ref={inputRef}
          placeholder={!selectedRepositoryId ? 'Select or index a repository first' : 'Ask a question...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!selectedRepositoryId || loading}
          aria-disabled={!selectedRepositoryId || loading}
        />
        <button type="submit" disabled={loading || !selectedRepositoryId} className="btn primary">
          {loading ? 'Waiting...' : 'Send'}
        </button>
      </form>
      {error && <div className="error">{error}</div>}
    </div>
  )
}
