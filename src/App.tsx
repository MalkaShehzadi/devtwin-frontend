import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import ChatPage from './pages/ChatPage'
import RepositoriesPage from './pages/RepositoriesPage'
import SettingsPage from './pages/SettingsPage'
import ConversationsPage from './pages/ConversationsPage'
import type { ConversationDetail, RepositoryIndexResponse } from './types/api'
import {
  loadRepositories,
  loadSelectedRepositoryId,
  saveRepositories,
  saveSelectedRepositoryId,
  clearRepositoryStorage,
} from './utils/repositoryStorage'
import './App.css'
import {
  clearSettingsStorage,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  type LocalSettings,
} from './utils/settingsStorage'

export default function App() {
  const [page, setPage] = useState<'chat' | 'repositories' | 'conversations' | 'settings'>('chat')
  const [repositories, setRepositories] = useState<RepositoryIndexResponse[]>(loadRepositories)
  const [settings, setSettings] = useState<LocalSettings>(loadSettings)
  const [selectedRepositoryId, setSelectedRepositoryId] = useState<string | undefined>(
    () => {
      const savedRepositoryId = loadSelectedRepositoryId()
      const initialSettings = loadSettings()
      const preferredRepositoryId = initialSettings.rememberLastRepository
        ? savedRepositoryId
        : initialSettings.defaultRepositoryId
      return repositories.some(
        (repository) => repository.repository_id === preferredRepositoryId,
      )
        ? preferredRepositoryId
        : repositories.some((repository) => repository.repository_id === initialSettings.defaultRepositoryId)
          ? initialSettings.defaultRepositoryId
          : repositories[0]?.repository_id
    },
  )
  const [reopenedConversation, setReopenedConversation] = useState<ConversationDetail>()

  useEffect(() => {
    saveSelectedRepositoryId(settings.rememberLastRepository ? selectedRepositoryId : undefined)
  }, [selectedRepositoryId, settings.rememberLastRepository])

  useEffect(() => {
    saveSettings(settings)
    if (settings.theme === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = settings.theme
  }, [settings])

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
    if (settings.rememberLastRepository) saveSelectedRepositoryId(repository.repository_id)
  }

  function changeRepository(repositoryId: string | undefined) {
    setSelectedRepositoryId(repositoryId)
    if (settings.rememberLastRepository) saveSelectedRepositoryId(repositoryId)
  }

  function updateSettings(updates: Partial<LocalSettings>) {
    setSettings((current) => ({ ...current, ...updates }))
  }

  function handleNavigate(p: typeof page) {
    if (p !== 'chat') setReopenedConversation(undefined)
    setPage(p)
  }

  function openConversation(conversation: ConversationDetail) {
    const repositoryExists = repositories.some(
      (repository) => repository.repository_id === conversation.repository_id,
    )

    if (!repositoryExists) {
      setRepositories((current) => {
        const updated = [
          ...current,
          {
            repository_id: conversation.repository_id,
            repository_url: '',
            status: 'history-only',
          },
        ]
        saveRepositories(updated)
        return updated
      })
    }

    changeRepository(conversation.repository_id)
    setReopenedConversation(conversation)
    setPage('chat')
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
            initialConversation={reopenedConversation}
            settings={settings}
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
        {page === 'conversations' && (
          <ConversationsPage
            repositories={repositories}
            onOpenConversation={openConversation}
          />
        )}
        {page === 'settings' && (
          <SettingsPage
            repositories={repositories}
            settings={settings}
            onUpdateSettings={updateSettings}
            onClearRepositoryPreferences={() => {
              clearRepositoryStorage()
              setRepositories([])
              setSelectedRepositoryId(undefined)
              updateSettings({ defaultRepositoryId: undefined })
            }}
            onClearAllPreferences={() => {
              clearRepositoryStorage()
              clearSettingsStorage()
              setRepositories([])
              setSelectedRepositoryId(undefined)
              setSettings({ ...DEFAULT_SETTINGS })
            }}
          />
        )}
      </main>
    </div>
  )
}
