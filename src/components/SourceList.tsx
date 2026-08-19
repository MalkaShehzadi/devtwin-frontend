import type { SourceItem } from '../types/api'

export default function SourceList({ sources }: { sources?: SourceItem[] }) {
  if (!sources || sources.length === 0) return null
  return (
    <div className="source-list">
      {sources.map((s, i) => (
        <div className="source" key={i}>
          <div className="source-path">{s.relative_path}</div>
          <div className="source-meta">
            {s.start_line != null && s.end_line != null && (
              <span>Lines {s.start_line}-{s.end_line}</span>
            )}
            {s.score != null && (
              <span>Score: {s.score.toFixed(3)}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
