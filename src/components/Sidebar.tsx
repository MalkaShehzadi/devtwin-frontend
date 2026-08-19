
type NavPage = 'chat' | 'repositories' | 'conversations' | 'settings'

type Props = {
  active: NavPage
  onNavigate: (page: NavPage) => void
}

export default function Sidebar({ active, onNavigate }: Props) {
  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="brand">
        <div className="logo" aria-hidden>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="24" height="24" rx="6" fill="#0b3b6f" />
            <path d="M6 12h12M6 8h12M6 16h12" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="brand-text">DevTwin</div>
      </div>
      <nav>
        <NavButton label="Chat" id="chat" active={active} onNavigate={onNavigate} />
        <NavButton label="Repositories" id="repositories" active={active} onNavigate={onNavigate} />
        <NavButton label="Conversations" id="conversations" active={active} onNavigate={onNavigate} />
        <NavButton label="Settings" id="settings" active={active} onNavigate={onNavigate} />
      </nav>
    </aside>
  )
}

function NavButton({ label, id, active, onNavigate }: { label: string; id: NavPage; active: NavPage; onNavigate: (p: NavPage) => void }) {
  return (
    <button className={`nav-btn ${active === id ? 'active' : ''}`} onClick={() => onNavigate(id)} aria-current={active === id ? 'page' : undefined}>
      <span className="nav-label">{label}</span>
    </button>
  )
}
