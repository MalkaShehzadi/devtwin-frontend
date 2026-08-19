import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import ChatPage from './pages/ChatPage'
import RepositoriesPage from './pages/RepositoriesPage'
import ComingSoonPage from './pages/ComingSoonPage'
import type { RepositoryIndexResponse } from './types/api'
import {
  loadRepositories,
  loadSelectedRepositoryId,
  saveRepositories,
  saveSelectedRepositoryId,
} from './utils/repositoryStorage'
import './App.css'

export default function App() {
  const [page, setPage] = useState<'chat' | 'repositories' | 'conversations' | 'settings'>('chat')
  const [repositories, setRepositories] = useState<RepositoryIndexResponse[]>(loadRepositories)
  const [selectedRepositoryId, setSelectedRepositoryId] = useState<string | undefined>(
    () => {
      const savedRepositoryId = loadSelectedRepositoryId()
      return repositories.some(
        (repository) => repository.repository_id === savedRepositoryId,
      )
        ? savedRepositoryId
        : repositories[0]?.repository_id
    },
  )

  useEffect(() => {
    saveSelectedRepositoryId(selectedRepositoryId)
  }, [selectedRepositoryId])

  function addRepository(repository: RepositoryIndexResponse) {
    setRepositories((current) => {
      const existingIndex = current.findIndex(
        (item) => item.repository_id === repository.repository_id,
      )
      const updated = [...current]

      if (existingIndex === -1) updated.push(repository)
      else updated[existingIndex] = repository

      saveRepositories(updated)
      return updated
    })
    setSelectedRepositoryId(repository.repository_id)
    saveSelectedRepositoryId(repository.repository_id)
  }

  function changeRepository(repositoryId: string | undefined) {
    setSelectedRepositoryId(repositoryId)
    saveSelectedRepositoryId(repositoryId)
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
            selectedRepositoryId={selectedRepositoryId}
            onChangeRepository={changeRepository}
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
