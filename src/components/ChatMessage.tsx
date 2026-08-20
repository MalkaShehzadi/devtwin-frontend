import type { SourceItem } from '../types/api'
import type { LocalSettings } from '../utils/settingsStorage'
import MarkdownRenderer from './MarkdownRenderer'
import SourceList from './SourceList'

export function ChatMessage({ role, text, sources, settings }: {
  role: 'user' | 'assistant'
  text: string
  sources?: SourceItem[]
  settings: LocalSettings
}) {
  return (
    <div className={`chat-message ${role}`}>
      <div className="bubble">
        <div className="message-text">
          {role === 'assistant' ? <MarkdownRenderer text={text} /> : <>{text}</>}
        </div>
      </div>
      {role === 'assistant' && (
        <SourceList
          sources={sources}
          showScores={settings.showSimilarityScores}
          showPreviews={settings.showSourcePreviews}
          compact={settings.compactSourceCards}
        />
      )}
    </div>
  )
}
