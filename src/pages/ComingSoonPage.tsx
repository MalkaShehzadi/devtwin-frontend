export default function ComingSoonPage({ title }: { title?: string }) {
  return (
    <div className="page coming-soon">
      <h2>{title || 'Coming soon'}</h2>
      <p>This section is not available yet. Check back later.</p>
    </div>
  )
}
