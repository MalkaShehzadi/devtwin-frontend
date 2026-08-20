export const SETTINGS_STORAGE_KEY = 'devtwin.settings'

export type ThemePreference = 'system' | 'light' | 'dark'
export type SourceCount = 3 | 5 | 8

export type LocalSettings = {
  defaultRepositoryId?: string
  rememberLastRepository: boolean
  theme: ThemePreference
  compactSourceCards: boolean
  defaultSourceCount: SourceCount
  showSimilarityScores: boolean
  showSourcePreviews: boolean
}

export const DEFAULT_SETTINGS: LocalSettings = {
  rememberLastRepository: true,
  theme: 'system',
  compactSourceCards: false,
  defaultSourceCount: 5,
  showSimilarityScores: true,
  showSourcePreviews: true,
}

function isTheme(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark'
}

function isSourceCount(value: unknown): value is SourceCount {
  return value === 3 || value === 5 || value === 8
}

export function loadSettings(): LocalSettings {
  try {
    const parsed = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) ?? '{}') as Record<string, unknown>
    return {
      defaultRepositoryId: typeof parsed.defaultRepositoryId === 'string' ? parsed.defaultRepositoryId : undefined,
      rememberLastRepository: typeof parsed.rememberLastRepository === 'boolean' ? parsed.rememberLastRepository : DEFAULT_SETTINGS.rememberLastRepository,
      theme: isTheme(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme,
      compactSourceCards: typeof parsed.compactSourceCards === 'boolean' ? parsed.compactSourceCards : DEFAULT_SETTINGS.compactSourceCards,
      defaultSourceCount: isSourceCount(parsed.defaultSourceCount) ? parsed.defaultSourceCount : DEFAULT_SETTINGS.defaultSourceCount,
      showSimilarityScores: typeof parsed.showSimilarityScores === 'boolean' ? parsed.showSimilarityScores : DEFAULT_SETTINGS.showSimilarityScores,
      showSourcePreviews: typeof parsed.showSourcePreviews === 'boolean' ? parsed.showSourcePreviews : DEFAULT_SETTINGS.showSourcePreviews,
    }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(settings: LocalSettings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Keep preferences usable for this session if browser storage is unavailable.
  }
}

export function clearSettingsStorage() {
  try {
    localStorage.removeItem(SETTINGS_STORAGE_KEY)
  } catch {
    // The in-memory settings can still be reset.
  }
}
