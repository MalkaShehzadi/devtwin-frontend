import type { SourceItem } from '../types/api'
import MarkdownRenderer from './MarkdownRenderer'

export function ChatMessage({
  role,
  text,
  sources,
}: {
  role: 'user' | 'assistant'
  text: string
  sources?: SourceItem[]
}) {
  return (
    <div className={`chat-message ${role}`}>
      <div className="bubble">
        <div className="message-text">
          {role === 'assistant' ? (
            <MarkdownRenderer text={text} />
          ) : (
            <>{text}</>
          )}
        </div>
      </div>
      {role === 'assistant' && sources && sources.length > 0 && (
        <div className="sources">
          {sources.map((s, i) => (
            <div className="source-card" key={s.chunk_id || i}>
              <div className="path">{s.relative_path}</div>
              <div className="meta">
                {s.start_line != null && s.end_line != null && (
                  <span>
                    Lines {s.start_line}–{s.end_line}
                  </span>
                )}
                {s.score != null && (
                  <span className="score">Score {s.score.toFixed(3)}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
