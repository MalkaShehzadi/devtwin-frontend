import { useEffect, useState } from 'react'
import { getConversation, listConversations } from '../api/client'
import type {
  ConversationDetail,
  ConversationSummary,
  RepositoryIndexResponse,
} from '../types/api'

type Props = {
  repositories: RepositoryIndexResponse[]
  onOpenConversation: (conversation: ConversationDetail) => void
}

function errorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object' || !('status' in error)) return undefined
  return typeof error.status === 'number' ? error.status : undefined
}

function formatUpdatedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown update time'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export default function ConversationsPage({ repositories, onOpenConversation }: Props) {
  const [repositoryFilter, setRepositoryFilter] = useState('')
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [openingId, setOpeningId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    listConversations(repositoryFilter || undefined)
      .then((items) => {
        if (active) setConversations(items)
      })
      .catch((requestError: unknown) => {
        if (!active) return
        const status = errorStatus(requestError)
        if (status === 0) setError('Unable to reach the DevTwin backend.')
        else if (status === 503) setError('The conversation service is temporarily unavailable.')
        else setError('Unable to load conversations.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [repositoryFilter])

  async function openConversation(conversationId: string) {
    setOpeningId(conversationId)
    setError(null)
    try {
      onOpenConversation(await getConversation(conversationId))
    } catch (requestError: unknown) {
      const status = errorStatus(requestError)
      if (status === 0) setError('Unable to reach the DevTwin backend.')
      else if (status === 404) setError('This conversation could not be found.')
      else if (status === 503) setError('The conversation service is temporarily unavailable.')
      else setError('Unable to open this conversation.')
    } finally {
      setOpeningId(null)
    }
  }

  function changeRepositoryFilter(repositoryId: string) {
    setLoading(true)
    setError(null)
    setRepositoryFilter(repositoryId)
  }

  return (
    <div className="page conversations-page">
      <div className="conversations-header">
        <h2>Conversations</h2>
        <label>
          <span>Repository</span>
          <select
            value={repositoryFilter}
            onChange={(event) => changeRepositoryFilter(event.target.value)}
          >
            <option value="">All repositories</option>
            {repositories.map((repository) => (
              <option key={repository.repository_id} value={repository.repository_id}>
                {repository.repository_id}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <div className="error conversation-error">{error}</div>}
      {loading ? (
        <div className="empty-state card">Loading conversations...</div>
      ) : conversations.length === 0 ? (
        <div className="empty-state card">No saved conversations found.</div>
      ) : (
        <div className="conversation-list">
          {conversations.map((conversation) => (
            <button
              className="conversation-card card"
              key={conversation.conversation_id}
              onClick={() => openConversation(conversation.conversation_id)}
              disabled={openingId !== null}
            >
              <span className="conversation-title">
                {conversation.title || 'Untitled conversation'}
              </span>
              <span className="conversation-repository">{conversation.repository_id}</span>
              <span className="conversation-meta">
                {conversation.message_count} {conversation.message_count === 1 ? 'message' : 'messages'}
                {' · '}
                {formatUpdatedAt(conversation.updated_at)}
              </span>
              {openingId === conversation.conversation_id && (
                <span className="conversation-opening">Opening...</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
