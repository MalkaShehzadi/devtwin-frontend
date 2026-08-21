import { useCallback, useEffect, useRef, useState } from 'react'

type NavPage = 'chat' | 'repositories' | 'conversations' | 'settings'

type Props = {
  active: NavPage
  onNavigate: (page: NavPage) => void
}

export default function Sidebar({ active, onNavigate }: Props) {
  const [open, setOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState(
    () => window.matchMedia('(max-width: 1023px)').matches,
  )
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const closeDrawer = useCallback((restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) {
      requestAnimationFrame(() => menuButtonRef.current?.focus())
    }
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)')

    function handleBreakpointChange(event: MediaQueryListEvent) {
      setDrawerMode(event.matches)
      if (!event.matches) setOpen(false)
    }

    mediaQuery.addEventListener('change', handleBreakpointChange)
    return () => mediaQuery.removeEventListener('change', handleBreakpointChange)
  }, [])

  useEffect(() => {
    if (!drawerMode || !open) return

    const previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') closeDrawer()
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousBodyOverflow
    }
  }, [closeDrawer, drawerMode, open])

  function navigate(page: NavPage) {
    onNavigate(page)
    closeDrawer(drawerMode)
  }

  return (
    <>
      <button
        ref={menuButtonRef}
        type="button"
        className="menu-button"
        aria-label="Open navigation menu"
        aria-expanded={open}
        aria-controls="main-navigation"
        onClick={() => setOpen(true)}
      >
        <span aria-hidden="true">☰</span>
      </button>
      {drawerMode && open && <button type="button" className="sidebar-backdrop" aria-label="Close navigation menu" onClick={() => closeDrawer()} />}
      <aside
        id="main-navigation"
        className={`sidebar ${open ? 'open' : ''}`}
        aria-label="Main navigation"
        aria-hidden={drawerMode && !open ? true : undefined}
        inert={drawerMode && !open}
      >
        <div className="sidebar-heading">
          <div className="brand">
            <div className="logo" aria-hidden>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="24" height="24" rx="6" fill="#0b3b6f" />
                <path d="M6 12h12M6 8h12M6 16h12" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="brand-text">DevTwin</div>
          </div>
          <button ref={closeButtonRef} type="button" className="sidebar-close" aria-label="Close navigation menu" onClick={() => closeDrawer()}>×</button>
        </div>
        <nav>
          <NavButton label="Chat" id="chat" active={active} onNavigate={navigate} />
          <NavButton label="Repositories" id="repositories" active={active} onNavigate={navigate} />
          <NavButton label="Conversations" id="conversations" active={active} onNavigate={navigate} />
          <NavButton label="Settings" id="settings" active={active} onNavigate={navigate} />
        </nav>
      </aside>
    </>
  )
}

function NavButton({ label, id, active, onNavigate }: { label: string; id: NavPage; active: NavPage; onNavigate: (p: NavPage) => void }) {
  return (
    <button className={`nav-btn ${active === id ? 'active' : ''}`} onClick={() => onNavigate(id)} aria-current={active === id ? 'page' : undefined}>
      <span className="nav-label">{label}</span>
    </button>
  )
}
