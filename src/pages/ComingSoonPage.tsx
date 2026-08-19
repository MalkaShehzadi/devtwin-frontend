export default function ComingSoonPage({ title }: { title?: string }) {
  return (
    <div className="page coming-soon card">
      <h2>{title || 'Coming soon'}</h2>
      <p>This section is not available yet. We're working on it—check back soon.</p>
      <div className="coming-actions">
        <button className="btn">Go to Chat</button>
      </div>
    </div>
  )
}
