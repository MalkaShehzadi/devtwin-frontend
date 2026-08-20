import type { RepositoryIndexResponse } from '../types/api'

export const REPOSITORIES_STORAGE_KEY = 'devtwin.repositories'
export const SELECTED_REPOSITORY_STORAGE_KEY = 'devtwin.selectedRepositoryId'

const numericFields = [
  'files_loaded',
  'chunks_created',
  'chunks_embedded',
  'chunks_stored',
] as const

function parseRepository(value: unknown): RepositoryIndexResponse | null {
  if (!value || typeof value !== 'object') return null

  const record = value as Record<string, unknown>
  if (
    typeof record.repository_id !== 'string' ||
    !record.repository_id ||
    typeof record.repository_url !== 'string'
  ) {
    return null
  }

  const repository: RepositoryIndexResponse = {
    repository_id: record.repository_id,
    repository_url: record.repository_url,
  }

  if (typeof record.branch === 'string') repository.branch = record.branch
  if (typeof record.status === 'string') repository.status = record.status

  for (const field of numericFields) {
    if (typeof record[field] === 'number' && Number.isFinite(record[field])) {
      repository[field] = record[field]
    }
  }

  return repository
}

export function loadRepositories(): RepositoryIndexResponse[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(REPOSITORIES_STORAGE_KEY) ?? '[]',
    )
    if (!Array.isArray(parsed)) return []

    const repositories = parsed
      .map(parseRepository)
      .filter((repository): repository is RepositoryIndexResponse => repository !== null)

    return Array.from(
      new Map(repositories.map((repository) => [repository.repository_id, repository])).values(),
    )
  } catch {
    return []
  }
}

export function saveRepositories(repositories: RepositoryIndexResponse[]) {
  try {
    localStorage.setItem(REPOSITORIES_STORAGE_KEY, JSON.stringify(repositories))
  } catch {
    // Storage can be unavailable or full; keep the in-memory state usable.
  }
}

export function loadSelectedRepositoryId(): string | undefined {
  try {
    return localStorage.getItem(SELECTED_REPOSITORY_STORAGE_KEY) || undefined
  } catch {
    return undefined
  }
}

export function saveSelectedRepositoryId(repositoryId: string | undefined) {
  try {
    if (repositoryId) {
      localStorage.setItem(SELECTED_REPOSITORY_STORAGE_KEY, repositoryId)
    } else {
      localStorage.removeItem(SELECTED_REPOSITORY_STORAGE_KEY)
    }
  } catch {
    // Storage can be unavailable; selection still works for this session.
  }
}

export function clearRepositoryStorage() {
  try {
    localStorage.removeItem(REPOSITORIES_STORAGE_KEY)
    localStorage.removeItem(SELECTED_REPOSITORY_STORAGE_KEY)
  } catch {
    // Storage can be unavailable; the app can still clear its in-memory state.
  }
}
