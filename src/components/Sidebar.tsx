
type NavPage = 'chat' | 'repositories' | 'conversations' | 'settings'

type Props = {
  active: NavPage
  onNavigate: (page: NavPage) => void
}

export default function Sidebar({ active, onNavigate }: Props) {
  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="brand">DevTwin</div>
      <nav>
        <button
          className={active === 'chat' ? 'active' : ''}
          onClick={() => onNavigate('chat')}
        >
          Chat
        </button>
        <button
          className={active === 'repositories' ? 'active' : ''}
          onClick={() => onNavigate('repositories')}
        >
          Repositories
        </button>
        <button
          className={active === 'conversations' ? 'active' : ''}
          onClick={() => onNavigate('conversations')}
        >
          Conversations
        </button>
        <button
          className={active === 'settings' ? 'active' : ''}
          onClick={() => onNavigate('settings')}
        >
          Settings
        </button>
      </nav>
    </aside>
  )
}
