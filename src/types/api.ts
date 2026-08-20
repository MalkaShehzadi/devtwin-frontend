export type RepositoryIndexRequest = {
  repository_url: string
  branch?: string
}

export type RepositoryIndexResponse = {
  repository_url: string
  repository_id: string
  branch?: string
  files_loaded?: number
  chunks_created?: number
  chunks_embedded?: number
  chunks_stored?: number
  status?: string
}

export type SourceItem = {
  chunk_id: string
  relative_path: string
  chunk_index?: number
  start_line?: number
  end_line?: number
  content?: string
  score?: number
}

export type ChatAskRequest = {
  repository_id?: string
  question: string
  conversation_id?: string
  top_k?: number
}

export type ChatAskResponse = {
  answer: string
  conversation_id?: string
  sources?: SourceItem[]
}

export type ConversationSummary = {
  conversation_id: string
  repository_id: string
  created_at: string
  updated_at: string
  message_count: number
  title: string | null
}

export type ConversationHistoryMessage = {
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export type ConversationDetail = ConversationSummary & {
  messages: ConversationHistoryMessage[]
}

export type APIError = {
  detail?: string
}
