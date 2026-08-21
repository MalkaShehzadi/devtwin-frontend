import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import {
  ClerkLoading,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  useAuth,
  useUser,
} from '@clerk/react'
import Sidebar from './components/Sidebar'
import ChatPage from './pages/ChatPage'
import RepositoriesPage from './pages/RepositoriesPage'
import SettingsPage from './pages/SettingsPage'
import ConversationsPage from './pages/ConversationsPage'
import type { ConversationDetail, RepositoryIndexResponse, RepositorySummary } from './types/api'
import {
  loadSelectedRepositoryId,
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
  listRepositories,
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
  const { user } = useUser()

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

  return <DevTwinApp key={user?.id ?? 'signed-in'} />
}

function DevTwinApp() {
  const { user } = useUser()
  const userId = user?.id
  const [page, setPage] = useState<'chat' | 'repositories' | 'conversations' | 'settings'>('chat')
  const [repositories, setRepositories] = useState<RepositoryIndexResponse[]>([])
  const [settings, setSettings] = useState<LocalSettings>(loadSettings)
  const [initialRepositoryPreferences] = useState(() => ({
    rememberLastRepository: settings.rememberLastRepository,
    defaultRepositoryId: settings.defaultRepositoryId,
  }))
  const [selectedRepositoryId, setSelectedRepositoryId] = useState<string | undefined>()
  const [repositoriesError, setRepositoriesError] = useState<string | null>(null)
  const [repositoriesLoading, setRepositoriesLoading] = useState(false)
  const [reopenedConversation, setReopenedConversation] = useState<ConversationDetail>()

  const loadRepositoriesForUser = useCallback(async (
    preferredRepositoryId?: string,
    isActive: () => boolean = () => true,
  ) => {
    if (!userId) return

    const rememberedRepositoryId = initialRepositoryPreferences.rememberLastRepository
      ? loadSelectedRepositoryId(userId)
      : undefined

    await Promise.resolve()
    setRepositoriesLoading(true)
    setRepositoriesError(null)

    try {
      const items: RepositorySummary[] = await listRepositories()
      if (!isActive()) return

      const ownedRepositories = items.map((item) => ({
        ...item,
        repository_id: item.repository_id,
        repository_url: item.repository_url,
      }))
      const repositoryExists = (repositoryId?: string) => Boolean(
        repositoryId && ownedRepositories.some(
          (repository) => repository.repository_id === repositoryId,
        ),
      )
      const nextRepositoryId = repositoryExists(preferredRepositoryId)
        ? preferredRepositoryId
        : repositoryExists(rememberedRepositoryId)
          ? rememberedRepositoryId
          : repositoryExists(initialRepositoryPreferences.defaultRepositoryId)
            ? initialRepositoryPreferences.defaultRepositoryId
            : ownedRepositories[0]?.repository_id

      setRepositories(ownedRepositories)
      setSelectedRepositoryId(nextRepositoryId)
    } catch (requestError: unknown) {
      if (!isActive()) return

      const status = typeof requestError === 'object' && requestError && 'status' in requestError
        ? Number((requestError as { status?: number }).status)
        : undefined

      setRepositories([])
      setSelectedRepositoryId(undefined)
      if (status === 401) {
        setRepositoriesError('Your session has expired. Please sign in again.')
      } else if (status === 0 || status === 503) {
        setRepositoriesError('Unable to load your repositories right now. Please try again.')
      } else {
        setRepositoriesError('Unable to load your repositories.')
      }
    } finally {
      if (isActive()) setRepositoriesLoading(false)
    }
  }, [initialRepositoryPreferences, userId])

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      if (active) return loadRepositoriesForUser(undefined, () => active)
    })

    return () => {
      active = false
    }
  }, [loadRepositoriesForUser])

  useEffect(() => {
    saveSelectedRepositoryId(settings.rememberLastRepository ? selectedRepositoryId : undefined, userId)
  }, [selectedRepositoryId, settings.rememberLastRepository, userId])

  useEffect(() => {
    saveSettings(settings)
    if (settings.theme === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = settings.theme
  }, [settings])

  function changeRepository(repositoryId: string | undefined) {
    setSelectedRepositoryId(repositoryId)
    if (settings.rememberLastRepository) saveSelectedRepositoryId(repositoryId, userId)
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

    if (repositoryExists) {
      changeRepository(conversation.repository_id)
    } else {
      setSelectedRepositoryId(undefined)
    }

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
            repositoriesError={repositoriesError}
            repositoriesLoading={repositoriesLoading}
          />
        )}
        {page === 'repositories' && (
          <RepositoriesPage
            onAdd={(r) => {
              setPage('chat')
              void loadRepositoriesForUser(r.repository_id)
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
              clearRepositoryStorage(userId)
              setSelectedRepositoryId(undefined)
              updateSettings({ defaultRepositoryId: undefined })
            }}
            onClearAllPreferences={() => {
              clearRepositoryStorage(userId)
              clearSettingsStorage()
              setSelectedRepositoryId(undefined)
              setSettings({ ...DEFAULT_SETTINGS })
            }}
          />
        )}
      </main>
    </div>
  )
}
