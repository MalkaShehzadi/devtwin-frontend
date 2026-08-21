import { useEffect, useLayoutEffect, useState } from 'react'
import {
  ClerkLoading,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  useAuth,
} from '@clerk/react'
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
import {
  clearAuthTokenProvider,
  configureAuthTokenProvider,
} from './api/client'

export default function App() {
  return (
    <>
      <ClerkLoading>
        <div className="app-loading" role="status">Loading DevTwin...</div>
      </ClerkLoading>
      <Show when="signed-out">
        <AuthPage />
      </Show>
      <Show when="signed-in">
        <AuthenticatedApp />
      </Show>
    </>
  )
}

function AuthPage() {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-logo" aria-hidden="true">DT</div>
        <p className="auth-brand">DevTwin</p>
        <h1 id="auth-title">Understand your codebase with AI</h1>
        <p className="auth-copy">
          Ask questions, explore sources, and keep your repository conversations private to your account.
        </p>
        <div className="auth-actions">
          <SignInButton mode="modal">
            <button type="button" className="auth-primary-button">Sign in</button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button type="button" className="auth-secondary-button">Create account</button>
          </SignUpButton>
        </div>
      </section>
    </main>
  )
}

function AuthenticatedApp() {
  const { getToken, isLoaded, isSignedIn } = useAuth()

  useLayoutEffect(() => {
    if (!isLoaded || !isSignedIn) return

    configureAuthTokenProvider(() => getToken())

    return () => {
      clearAuthTokenProvider()
    }
  }, [getToken, isLoaded, isSignedIn])

  if (!isLoaded || !isSignedIn) {
    return <div className="app-loading" role="status">Loading DevTwin...</div>
  }

  return <DevTwinApp />
}

function DevTwinApp() {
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
      <div className="account-button" aria-label="Account menu">
        <UserButton />
      </div>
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
