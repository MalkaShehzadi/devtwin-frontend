export const SELECTED_REPOSITORY_STORAGE_KEY = 'devtwin.selectedRepositoryId'

export function getSelectedRepositoryStorageKey(userId?: string) {
  return userId ? `${SELECTED_REPOSITORY_STORAGE_KEY}.${userId}` : SELECTED_REPOSITORY_STORAGE_KEY
}

export function loadSelectedRepositoryId(userId?: string): string | undefined {
  try {
    return localStorage.getItem(getSelectedRepositoryStorageKey(userId)) || undefined
  } catch {
    return undefined
  }
}

export function saveSelectedRepositoryId(repositoryId: string | undefined, userId?: string) {
  try {
    const key = getSelectedRepositoryStorageKey(userId)
    if (repositoryId) {
      localStorage.setItem(key, repositoryId)
    } else {
      localStorage.removeItem(key)
    }
  } catch {
    // Storage can be unavailable; selection still works for this session.
  }
}

export function clearRepositoryStorage(userId?: string) {
  try {
    localStorage.removeItem(getSelectedRepositoryStorageKey(userId))

    if (userId) {
      localStorage.removeItem(SELECTED_REPOSITORY_STORAGE_KEY)
    }
  } catch {
    // Storage can be unavailable; the app can still clear its in-memory state.
  }
}
