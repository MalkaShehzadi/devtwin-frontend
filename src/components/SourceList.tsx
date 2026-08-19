import type { SourceItem } from '../types/api'

import { useState } from 'react'

export default function SourceList({ sources }: { sources?: SourceItem[] }) {
  if (!sources || sources.length === 0) return null
  return (
    <div className="source-list">
      {sources.map((s, i) => (
        <SourceCard key={s.chunk_id || i} source={s} />
      ))}
    </div>
  )
}

function SourceCard({ source }: { source: SourceItem }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="source-card">
      <div className="source-head">
        <div className="source-path">{source.relative_path}</div>
        <div className="source-meta">
          {source.start_line != null && source.end_line != null && (
            <span>Lines {source.start_line}–{source.end_line}</span>
          )}
          {source.score != null && (
            <span className="score">Score {source.score.toFixed(3)}</span>
          )}
        </div>
      </div>
      {source.content && (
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
