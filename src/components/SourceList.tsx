import type { SourceItem } from '../types/api'

import { useState } from 'react'

export default function SourceList({ sources, showScores, showPreviews, compact }: { sources?: SourceItem[]; showScores: boolean; showPreviews: boolean; compact: boolean }) {
  if (!sources || sources.length === 0) return null
  return (
    <div className={`sources source-list ${compact ? 'compact' : ''}`}>
      {sources.map((s, i) => (
        <SourceCard key={s.chunk_id || i} source={s} showScores={showScores} showPreviews={showPreviews} />
      ))}
    </div>
  )
}

function SourceCard({ source, showScores, showPreviews }: { source: SourceItem; showScores: boolean; showPreviews: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="source-card">
      <div className="source-head">
        <div className="source-path">{source.relative_path}</div>
        <div className="source-meta">
          {source.start_line != null && source.end_line != null && (
            <span>Lines {source.start_line}–{source.end_line}</span>
          )}
          {showScores && source.score != null && (
            <span className="score">Score {source.score.toFixed(3)}</span>
          )}
        </div>
      </div>
      {showPreviews && source.content && (
        <div className="source-preview">
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            {open ? 'Hide preview' : 'Show preview'}
          </button>
          {open && (
            <pre className="preview-code">
              <code>{source.content}</code>
            </pre>
          )}
        </div>
      )}
    </div>
  )
}
