import type { RepositoryIndexResponse } from '../types/api'
import type { LocalSettings, SourceCount, ThemePreference } from '../utils/settingsStorage'

function repositoryLabel(repository: RepositoryIndexResponse) {
  try {
    const path = new URL(repository.repository_url).pathname.replace(/^\/+|\/+$/g, '').replace(/\.git$/, '')
    return path || repository.repository_id
  } catch {
    return repository.repository_url || repository.repository_id
  }
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`toggle ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
      <span className="toggle-thumb" />
    </button>
  )
}

export default function SettingsPage({ repositories, settings, onUpdateSettings, onClearRepositoryPreferences, onClearAllPreferences }: {
  repositories: RepositoryIndexResponse[]
  settings: LocalSettings
  onUpdateSettings: (updates: Partial<LocalSettings>) => void
  onClearRepositoryPreferences: () => void
  onClearAllPreferences: () => void
}) {
  function confirmRepositoryClear() {
    if (window.confirm('Clear saved repositories and repository selection from this browser?')) onClearRepositoryPreferences()
  }

  function confirmAllClear() {
    if (window.confirm('Reset all local DevTwin preferences in this browser? Backend data will not be deleted.')) onClearAllPreferences()
  }

  return (
    <div className="page settings-page">
      <header className="settings-header"><h2>Settings</h2><p>Personalize how DevTwin works in this browser.</p></header>
      <div className="settings-sections">
        <section className="card settings-card" aria-labelledby="general-heading">
          <div className="section-heading"><h3 id="general-heading">General</h3><p>Choose how DevTwin opens your repositories.</p></div>
          <div className="setting-row">
            <div><label htmlFor="default-repository">Default repository</label><p>Used when there is no remembered selection.</p></div>
            <select id="default-repository" value={settings.defaultRepositoryId ?? ''} onChange={(event) => onUpdateSettings({ defaultRepositoryId: event.target.value || undefined })}>
              <option value="">No default</option>
              {repositories.map((repository) => <option key={repository.repository_id} value={repository.repository_id}>{repositoryLabel(repository)}</option>)}
            </select>
          </div>
          <SettingToggle label="Remember last selected repository" helper="Resume with your most recently used repository." checked={settings.rememberLastRepository} onChange={(checked) => onUpdateSettings({ rememberLastRepository: checked })} />
          <div className="setting-row action-row"><div><span className="setting-label">Saved repository preferences</span><p>Remove saved repositories and their local selection.</p></div><button type="button" className="btn secondary" onClick={confirmRepositoryClear}>Clear repository preferences</button></div>
        </section>

        <section className="card settings-card" aria-labelledby="appearance-heading">
          <div className="section-heading"><h3 id="appearance-heading">Appearance</h3><p>Adjust DevTwin to your workspace.</p></div>
          <div className="setting-row">
            <div><label htmlFor="theme">Theme</label><p>Follow your device or choose a fixed theme.</p></div>
            <select id="theme" value={settings.theme} onChange={(event) => onUpdateSettings({ theme: event.target.value as ThemePreference })}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
          </div>
          <SettingToggle label="Compact source cards" helper="Use less space for source references in Chat." checked={settings.compactSourceCards} onChange={(checked) => onUpdateSettings({ compactSourceCards: checked })} />
        </section>

        <section className="card settings-card" aria-labelledby="chat-heading">
          <div className="section-heading"><h3 id="chat-heading">Chat &amp; Sources</h3><p>Control how repository context appears in answers.</p></div>
          <div className="setting-row">
            <div><label htmlFor="source-count">Default source count</label><p>Maximum sources requested for each answer.</p></div>
            <select id="source-count" value={settings.defaultSourceCount} onChange={(event) => onUpdateSettings({ defaultSourceCount: Number(event.target.value) as SourceCount })}><option value="3">3</option><option value="5">5</option><option value="8">8</option></select>
          </div>
          <SettingToggle label="Show similarity scores" helper="Display relevance scores alongside sources." checked={settings.showSimilarityScores} onChange={(checked) => onUpdateSettings({ showSimilarityScores: checked })} />
          <SettingToggle label="Show source previews" helper="Allow source code and content previews to be expanded." checked={settings.showSourcePreviews} onChange={(checked) => onUpdateSettings({ showSourcePreviews: checked })} />
        </section>

        <section className="card settings-card privacy-card" aria-labelledby="privacy-heading">
          <div className="section-heading"><h3 id="privacy-heading">Data &amp; Privacy</h3><p>Understand what is stored and where.</p></div>
          <div className="privacy-copy"><p>Repository and display preferences are stored only in this browser. Conversation history is persisted by the DevTwin backend.</p><p>Clearing local preferences does not delete indexed repositories, Qdrant vectors, or PostgreSQL conversation data.</p></div>
          <div className="danger-zone"><div><span className="setting-label">Clear local preferences</span><p>Reset repository, appearance, and Chat preferences on this device.</p></div><button type="button" className="btn danger" onClick={confirmAllClear}>Clear local preferences</button></div>
        </section>

        <section className="card settings-card about-card" aria-labelledby="about-heading">
          <div><h3 id="about-heading">DevTwin</h3><p>AI-powered repository intelligence and codebase Q&amp;A.</p></div><span className="version">Version 0.1.0</span>
          <div className="project-links"><a href="https://github.com/MalkaShehzadi/DevTwin" target="_blank" rel="noopener noreferrer">DevTwin backend <span aria-hidden="true">↗</span></a><a href="https://github.com/MalkaShehzadi/devtwin-frontend" target="_blank" rel="noopener noreferrer">DevTwin frontend <span aria-hidden="true">↗</span></a></div>
        </section>
      </div>
    </div>
  )
}

function SettingToggle({ label, helper, checked, onChange }: { label: string; helper: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <div className="setting-row"><div><span className="setting-label">{label}</span><p>{helper}</p></div><Toggle label={label} checked={checked} onChange={onChange} /></div>
}
