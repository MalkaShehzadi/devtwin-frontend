import { useState, useEffect, useRef } from 'react'
import { chatAsk } from '../api/client'
import type { ChatAskRequest, ChatAskResponse, SourceItem } from '../types/api'
import { ChatMessage } from '../components/ChatMessage'

export default function ChatPage({
  repositories,
  onChangeRepository,
}: {
  repositories: { repository_id: string; repository_url?: string }[]
  onChangeRepository: () => void
}) {
  const [selectedRepo, setSelectedRepo] = useState<string | undefined>(
    repositories[0]?.repository_id,
  )
  const [conversationId, setConversationId] = useState<string | undefined>(
    undefined,
  )
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; sources?: SourceItem[] }[]>(
    [],
  )
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setSelectedRepo(repositories[0]?.repository_id)
  }, [repositories])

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
        repository_id: selectedRepo,
        question: q,
        conversation_id: conversationId,
      }
      const resp: ChatAskResponse = await chatAsk(payload)
      setConversationId(resp.conversation_id || conversationId)
      setMessages((m) => [...m, { role: 'assistant', text: resp.answer || '', sources: resp.sources }])
    } catch (err: any) {
      const status = err?.status
      if (status === 404) setError('No repository context found. Please index a repository.')
      else if (status === 409) setError('Conversation belongs to another repository. Start a new conversation.')
      else if (status === 422) setError('Validation error. Check your input.')
      else if (status === 503) setError('Service unavailable. Try again later.')
      else setError(err?.message || 'Unexpected error')
    } finally {
      setLoading(false)
    }
  }

  function onSubmit(e?: React.FormEvent) {
    e?.preventDefault()
    if (!input.trim()) return
    sendQuestion(input.trim())
    setInput('')
    inputRef.current?.focus()
  }

  function handleRepoChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const v = e.target.value
    setSelectedRepo(v || undefined)
    // Reset conversation when repository changes
    setConversationId(undefined)
    setMessages([])
    onChangeRepository()
  }

  return (
    <div className="page chat">
      <div className="chat-header">
        <div className="repo-select">
          <label>
            Repository
            <select value={selectedRepo} onChange={handleRepoChange}>
              <option value="">-- select repository --</option>
              {repositories.map((r) => (
                <option key={r.repository_id} value={r.repository_id}>
                      {r.repository_url || r.repository_id}
                </option>
              ))}
            </select>
          </label>
          <button onClick={resetConversation}>New Conversation</button>
        </div>
      </div>

      <div className="chat-body">
        <div className="messages">
          {messages.map((m, i) => (
            <ChatMessage key={i} role={m.role} text={m.text} sources={m.sources} />
          ))}
        </div>
      </div>

      <form className="chat-input" onSubmit={onSubmit}>
        <input
          ref={inputRef}
          placeholder={repositories.length === 0 ? 'Index a repository first' : 'Ask a question...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={repositories.length === 0}
        />
        <button type="submit" disabled={loading || repositories.length === 0}>
          {loading ? 'Waiting...' : 'Send'}
        </button>
      </form>
      {error && <div className="error">{error}</div>}
    </div>
  )
}
