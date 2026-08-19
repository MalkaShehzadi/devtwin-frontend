import { useState } from 'react'
import Sidebar from './components/Sidebar'
import ChatPage from './pages/ChatPage'
import RepositoriesPage from './pages/RepositoriesPage'
import ComingSoonPage from './pages/ComingSoonPage'
import './App.css'

export default function App() {
  const [page, setPage] = useState<'chat' | 'repositories' | 'conversations' | 'settings'>('chat')
  const [repositories, setRepositories] = useState<{ repository_id: string; repository_url?: string }[]>([])

  function addRepository(r: any) {
    setRepositories((s) => [...s, r])
  }

  function handleNavigate(p: typeof page) {
    setPage(p)
  }

  return (
    <div className="app-root">
      <Sidebar active={page} onNavigate={handleNavigate} />
      <main className="main">
        {page === 'chat' && (
          <ChatPage
            repositories={repositories}
            onChangeRepository={() => {
              /* placeholder if we need to react to repo changes */
            }}
          />
        )}
        {page === 'repositories' && (
          <RepositoriesPage
            onAdd={(r) => {
              addRepository(r)
              setPage('chat')
            }}
          />
        )}
        {page === 'conversations' && <ComingSoonPage title="Conversations" />}
        {page === 'settings' && <ComingSoonPage title="Settings" />}
      </main>
    </div>
  )
}
