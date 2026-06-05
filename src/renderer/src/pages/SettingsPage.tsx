import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSettingsStore } from '../../../store/settingsStore'
import { FrameworkId } from '../../../types'

export default function SettingsPage(): React.JSX.Element {
  const navigate = useNavigate()
  const { settings, updateSettings } = useSettingsStore()
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errMsg, setErrMsg] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<{
    provider: string
    message: string
    success: boolean
  } | null>(null)
  const [isTesting, setIsTesting] = useState(false)

  const showFeedback = (msg: string, isError = false): void => {
    if (isError) {
      setErrMsg(msg)
      setTimeout(() => setErrMsg(null), 4000)
    } else {
      setSuccessMsg(msg)
      setTimeout(() => setSuccessMsg(null), 3000)
    }
  }

  const handleSelectFolder = async (): Promise<void> => {
    try {
      const folder = await window.electronStore.selectFolder()
      if (folder) {
        await updateSettings({ autoBackupFolder: folder })
        showFeedback('Backup folder updated successfully.')
      }
    } catch (err: unknown) {
      const error = err as Error
      showFeedback('Failed to select folder: ' + error.message, true)
    }
  }

  const handleExport = async (): Promise<void> => {
    try {
      const success = await window.electronStore.export()
      if (success) {
        showFeedback('Data exported successfully.')
      }
    } catch (err: unknown) {
      const error = err as Error
      showFeedback('Export failed: ' + error.message, true)
    }
  }

  const handleImport = async (): Promise<void> => {
    const confirmed = window.confirm(
      'WARNING: Importing data will completely overwrite all your current stories and settings. This cannot be undone. Are you sure you want to continue?'
    )
    if (!confirmed) return

    try {
      const success = await window.electronStore.import()
      if (success) {
        // Reload settings and projects stores after overwrite
        window.location.reload()
      }
    } catch (err: unknown) {
      const error = err as Error
      showFeedback('Import failed: ' + error.message, true)
    }
  }

  const handleTestConnection = async (
    provider: 'anthropic' | 'ollama' | 'lm-studio' | 'gemini' | 'openai' | 'openrouter'
  ): Promise<void> => {
    setIsTesting(true)
    setTestResult(null)
    try {
      const result = await window.llm.testConnection(provider)
      setTestResult({ provider, message: result.message, success: result.success })
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      setTestResult({ provider, message: 'IPC error: ' + errorMsg, success: false })
    } finally {
      setIsTesting(false)
    }
  }

  const enabledFrameworks = settings.enabledFrameworks || [
    'save-the-cat',
    'heros-journey',
    'mckee',
    'three-act',
    'fichtean-curve',
    'story-circle'
  ]

  const handleToggleFramework = async (
    id: 'save-the-cat' | 'heros-journey' | 'mckee' | 'three-act' | 'fichtean-curve' | 'story-circle'
  ): Promise<void> => {
    let newEnabled: typeof enabledFrameworks
    if (enabledFrameworks.includes(id)) {
      if (enabledFrameworks.length <= 1) {
        showFeedback('You must keep at least one story framework enabled.', true)
        return
      }
      newEnabled = enabledFrameworks.filter((f) => f !== id)
    } else {
      newEnabled = [...enabledFrameworks, id]
    }
    await updateSettings({ enabledFrameworks: newEnabled })
    showFeedback('Story frameworks updated.')
  }

  return (
    <div className="min-h-screen bg-brand-bg px-6 py-10 select-none">
      <div className="max-w-xl mx-auto bg-white border border-stone-200 rounded-xl shadow-sm p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-stone-50 rounded-lg text-stone-500 hover:text-stone-700 transition duration-150 cursor-pointer"
            aria-label="Go Back"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h1 className="text-3xl font-serif font-bold text-brand-text-primary">Settings</h1>
            <p className="text-brand-text-secondary text-sm">
              Configure your writing preferences and backups
            </p>
          </div>
        </div>

        {/* Feedback Messages */}
        {successMsg && (
          <div className="bg-green-50 border border-green-100 text-green-700 rounded-lg p-3 text-sm mb-6 animate-fade-in">
            {successMsg}
          </div>
        )}
        {errMsg && (
          <div className="bg-red-50 border border-red-100 text-red-700 rounded-lg p-3 text-sm mb-6 animate-fade-in">
            {errMsg}
          </div>
        )}

        {/* Settings Form */}
        <div className="space-y-8">
          {/* Section 1: Re-Entry Threshold */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-lg font-serif font-bold text-brand-text-primary mb-3">
              Re-Orientation Flow
            </h2>
            <p className="text-brand-text-secondary text-xs mb-4">
              If you stay away from a story for longer than this threshold, Inkbound will guide you
              back with a gentle warm-up screen to remind you of your details.
            </p>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="reEntrySelect"
                className="text-xs font-semibold uppercase text-brand-text-secondary"
              >
                Threshold Duration
              </label>
              <select
                id="reEntrySelect"
                value={
                  settings.reEntryThresholdHours === null ? 'never' : settings.reEntryThresholdHours
                }
                onChange={async (e) => {
                  const val = e.target.value
                  const threshold = val === 'never' ? null : (parseInt(val, 10) as 24 | 48 | 168)
                  await updateSettings({ reEntryThresholdHours: threshold })
                  showFeedback('Re-entry threshold updated.')
                }}
                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
              >
                <option value={24}>24 Hours</option>
                <option value={48}>48 Hours (Default)</option>
                <option value={168}>1 Week</option>
                <option value="never">Never (Skip Re-entry Flow)</option>
              </select>
            </div>
          </div>

          {/* Section 1.5: Appearance Theme */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-lg font-serif font-bold text-brand-text-primary mb-3">
              Appearance Theme
            </h2>
            <p className="text-brand-text-secondary text-xs mb-4">
              Switch the workspace style between Light mode and Dark mode. All elements are optimized for readability in either theme.
            </p>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="themeSelect"
                className="text-xs font-semibold uppercase text-brand-text-secondary"
              >
                Theme Mode
              </label>
              <select
                id="themeSelect"
                value={settings.theme || 'light'}
                onChange={async (e) => {
                  const val = e.target.value as 'light' | 'dark'
                  await updateSettings({ theme: val })
                  showFeedback('Theme preference updated.')
                }}
                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
              >
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>
          </div>

          {/* Section 2: Backup Preferences */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-lg font-serif font-bold text-brand-text-primary mb-3">
              Automatic Backups
            </h2>
            <p className="text-brand-text-secondary text-xs mb-4">
              Inkbound automatically backs up your stories to a folder of your choice on app launch
              if the selected interval has passed.
            </p>

            <div className="space-y-4">
              {/* Backup Folder */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase text-brand-text-secondary">
                  Backup Target Directory
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    placeholder="No folder configured"
                    value={settings.autoBackupFolder || ''}
                    className="flex-1 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-xs font-mono text-brand-text-secondary truncate focus:outline-none"
                  />
                  <button
                    onClick={handleSelectFolder}
                    className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium text-xs py-2 px-3 rounded-lg border border-stone-200 transition duration-150 cursor-pointer"
                  >
                    Browse...
                  </button>
                </div>
              </div>

              {/* Backup Frequency */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="frequencySelect"
                  className="text-xs font-semibold uppercase text-brand-text-secondary"
                >
                  Backup Frequency
                </label>
                <select
                  id="frequencySelect"
                  value={settings.autoBackupFrequency}
                  onChange={async (e) => {
                    const freq = e.target.value as 'daily' | 'weekly' | 'never'
                    await updateSettings({ autoBackupFrequency: freq })
                    showFeedback('Backup frequency updated.')
                  }}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="never">Never</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2.5: LLM Configuration */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-lg font-serif font-bold text-brand-text-primary mb-3">
              LLM Configuration
            </h2>
            <p className="text-brand-text-secondary text-xs mb-4">
              Configure the AI provider for generating content and rewards.
            </p>

            <div className="space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                  Provider
                </label>
                <select
                  value={settings.llmProvider || ''}
                  onChange={async (e) => {
                    const provider = e.target.value as
                      | 'anthropic'
                      | 'ollama'
                      | 'lm-studio'
                      | 'gemini'
                      | 'openai'
                      | 'openrouter'
                      | ''
                    await updateSettings({ llmProvider: provider === '' ? null : provider })
                    showFeedback('LLM provider updated.')
                  }}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
                >
                  <option value="">None (Disabled)</option>
                  <option value="anthropic">Anthropic (Claude)</option>
                  <option value="ollama">Ollama (Local)</option>
                  <option value="lm-studio">LM Studio (Local)</option>
                  <option value="gemini">Google (Gemini)</option>
                  <option value="openai">OpenAI (ChatGPT)</option>
                  <option value="openrouter">OpenRouter</option>
                </select>
              </div>

              {settings.llmProvider === 'anthropic' && (
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                    API Key
                  </label>
                  <input
                    type="password"
                    placeholder="sk-ant-api03-..."
                    value={settings.anthropicApiKey || ''}
                    onChange={async (e) =>
                      await updateSettings({ anthropicApiKey: e.target.value })
                    }
                    onBlur={() => showFeedback('API Key saved automatically.')}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                  />
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => handleTestConnection('anthropic')}
                      disabled={isTesting || !settings.anthropicApiKey}
                      className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold py-1.5 px-3 rounded border border-stone-200 transition cursor-pointer disabled:opacity-50"
                    >
                      {isTesting && testResult?.provider !== 'anthropic'
                        ? 'Testing...'
                        : 'Test Connection'}
                    </button>
                    {testResult?.provider === 'anthropic' && (
                      <span
                        className={`text-xs font-medium ${testResult.success ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {testResult.message}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {settings.llmProvider === 'ollama' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      Base URL
                    </label>
                    <input
                      type="text"
                      value={settings.ollamaBaseUrl || ''}
                      onChange={async (e) =>
                        await updateSettings({ ollamaBaseUrl: e.target.value })
                      }
                      onBlur={() => showFeedback('Base URL saved.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      Model Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. llama3"
                      value={settings.ollamaModel || ''}
                      onChange={async (e) => await updateSettings({ ollamaModel: e.target.value })}
                      onBlur={() => showFeedback('Model Name saved.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => handleTestConnection('ollama')}
                      disabled={isTesting}
                      className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold py-1.5 px-3 rounded border border-stone-200 transition cursor-pointer disabled:opacity-50"
                    >
                      {isTesting && testResult?.provider !== 'ollama'
                        ? 'Testing...'
                        : 'Test Connection'}
                    </button>
                    {testResult?.provider === 'ollama' && (
                      <span
                        className={`text-xs font-medium ${testResult.success ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {testResult.message}
                      </span>
                    )}
                  </div>
                </>
              )}

              {settings.llmProvider === 'lm-studio' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      Base URL
                    </label>
                    <input
                      type="text"
                      value={settings.lmStudioBaseUrl || ''}
                      onChange={async (e) =>
                        await updateSettings({ lmStudioBaseUrl: e.target.value })
                      }
                      onBlur={() => showFeedback('Base URL saved.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      Model Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. local-model"
                      value={settings.lmStudioModel || ''}
                      onChange={async (e) =>
                        await updateSettings({ lmStudioModel: e.target.value })
                      }
                      onBlur={() => showFeedback('Model Name saved.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => handleTestConnection('lm-studio')}
                      disabled={isTesting}
                      className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold py-1.5 px-3 rounded border border-stone-200 transition cursor-pointer disabled:opacity-50"
                    >
                      {isTesting && testResult?.provider !== 'lm-studio'
                        ? 'Testing...'
                        : 'Test Connection'}
                    </button>
                    {testResult?.provider === 'lm-studio' && (
                      <span
                        className={`text-xs font-medium ${testResult.success ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {testResult.message}
                      </span>
                    )}
                  </div>
                </>
              )}

              {settings.llmProvider === 'gemini' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      API Key
                    </label>
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={settings.geminiApiKey || ''}
                      onChange={async (e) => await updateSettings({ geminiApiKey: e.target.value })}
                      onBlur={() => showFeedback('API Key saved automatically.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      Model Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. gemini-2.5-flash"
                      value={settings.geminiModel || ''}
                      onChange={async (e) => await updateSettings({ geminiModel: e.target.value })}
                      onBlur={() => showFeedback('Model Name saved.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => handleTestConnection('gemini')}
                      disabled={isTesting || !settings.geminiApiKey}
                      className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold py-1.5 px-3 rounded border border-stone-200 transition cursor-pointer disabled:opacity-50"
                    >
                      {isTesting && testResult?.provider !== 'gemini'
                        ? 'Testing...'
                        : 'Test Connection'}
                    </button>
                    {testResult?.provider === 'gemini' && (
                      <span
                        className={`text-xs font-medium ${testResult.success ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {testResult.message}
                      </span>
                    )}
                  </div>
                </>
              )}

              {settings.llmProvider === 'openai' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      API Key
                    </label>
                    <input
                      type="password"
                      placeholder="sk-proj-..."
                      value={settings.openaiApiKey || ''}
                      onChange={async (e) => await updateSettings({ openaiApiKey: e.target.value })}
                      onBlur={() => showFeedback('API Key saved automatically.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      Base URL
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. https://api.openai.com/v1"
                      value={settings.openaiBaseUrl || ''}
                      onChange={async (e) =>
                        await updateSettings({ openaiBaseUrl: e.target.value })
                      }
                      onBlur={() => showFeedback('Base URL saved.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      Model Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. gpt-4o-mini"
                      value={settings.openaiModel || ''}
                      onChange={async (e) => await updateSettings({ openaiModel: e.target.value })}
                      onBlur={() => showFeedback('Model Name saved.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => handleTestConnection('openai')}
                      disabled={isTesting || !settings.openaiApiKey}
                      className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold py-1.5 px-3 rounded border border-stone-200 transition cursor-pointer disabled:opacity-50"
                    >
                      {isTesting && testResult?.provider !== 'openai'
                        ? 'Testing...'
                        : 'Test Connection'}
                    </button>
                    {testResult?.provider === 'openai' && (
                      <span
                        className={`text-xs font-medium ${testResult.success ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {testResult.message}
                      </span>
                    )}
                  </div>
                </>
              )}

              {settings.llmProvider === 'openrouter' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      API Key
                    </label>
                    <input
                      type="password"
                      placeholder="sk-or-v1-..."
                      value={settings.openrouterApiKey || ''}
                      onChange={async (e) =>
                        await updateSettings({ openrouterApiKey: e.target.value })
                      }
                      onBlur={() => showFeedback('API Key saved automatically.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase text-brand-text-secondary">
                      Model Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. google/gemini-2.5-flash"
                      value={settings.openrouterModel || ''}
                      onChange={async (e) =>
                        await updateSettings({ openrouterModel: e.target.value })
                      }
                      onBlur={() => showFeedback('Model Name saved.')}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => handleTestConnection('openrouter')}
                      disabled={isTesting || !settings.openrouterApiKey}
                      className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold py-1.5 px-3 rounded border border-stone-200 transition cursor-pointer disabled:opacity-50"
                    >
                      {isTesting && testResult?.provider !== 'openrouter'
                        ? 'Testing...'
                        : 'Test Connection'}
                    </button>
                    {testResult?.provider === 'openrouter' && (
                      <span
                        className={`text-xs font-medium ${testResult.success ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {testResult.message}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Section 2.8: Story Frameworks */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-lg font-serif font-bold text-brand-text-primary mb-3">
              Story Frameworks
            </h2>
            <p className="text-brand-text-secondary text-xs mb-4">
              Enable or disable narrative templates available during new project onboarding.
            </p>

            <div className="space-y-3">
              {[
                {
                  id: 'save-the-cat',
                  name: 'Save the Cat',
                  desc: "Blake Snyder's 15-beat structure"
                },
                {
                  id: 'heros-journey',
                  name: "Hero's Journey",
                  desc: 'Classic 12-stage adventure arc'
                },
                {
                  id: 'mckee',
                  name: 'McKee Story',
                  desc: "Robert McKee's character-driven 5-part structure"
                },
                {
                  id: 'three-act',
                  name: 'Classic 3 Act Structure',
                  desc: 'Universal Setup, Confrontation, and Resolution'
                },
                {
                  id: 'fichtean-curve',
                  name: 'Fichtean Curve',
                  desc: 'Escalating crises leading to climax'
                },
                {
                  id: 'story-circle',
                  name: "Dan Harmon's Story Circle",
                  desc: '8-step circular narrative journey'
                }
              ].map((fw) => {
                const isEnabled = enabledFrameworks.includes(fw.id as FrameworkId)
                return (
                  <label
                    key={fw.id}
                    className="flex items-start gap-3 p-3 border border-stone-200 rounded-lg hover:bg-stone-50/50 transition cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() =>
                        handleToggleFramework(
                          fw.id as
                            | 'save-the-cat'
                            | 'heros-journey'
                            | 'mckee'
                            | 'three-act'
                            | 'fichtean-curve'
                            | 'story-circle'
                        )
                      }
                      className="mt-0.5 rounded border-stone-300 text-brand-primary focus:ring-brand-primary cursor-pointer"
                    />
                    <div>
                      <div className="text-sm font-semibold text-brand-text-primary">{fw.name}</div>
                      <div className="text-xs text-brand-text-secondary">{fw.desc}</div>
                    </div>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Section 2.9: Logging Settings */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-lg font-serif font-bold text-brand-text-primary mb-3">
              Application Logging
            </h2>
            <p className="text-brand-text-secondary text-xs mb-4">
              Configure the minimum logging level saved to your logs directory. Set to DEBUG for
              developer diagnostic reports.
            </p>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="logLevelSelect"
                className="text-xs font-semibold uppercase text-brand-text-secondary"
              >
                Minimum Log Level
              </label>
              <select
                id="logLevelSelect"
                value={settings.logLevel || 'INFO'}
                onChange={async (e) => {
                  const level = e.target.value as 'DEBUG' | 'INFO' | 'WARN' | 'ERROR'
                  await updateSettings({ logLevel: level })
                  showFeedback('Log level updated.')
                }}
                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
              >
                <option value="DEBUG">DEBUG (All logs)</option>
                <option value="INFO">INFO (Normal info, warnings & errors)</option>
                <option value="WARN">WARN (Warnings & errors only)</option>
                <option value="ERROR">ERROR ONLY (Errors only)</option>
              </select>
            </div>
          </div>

          {/* Section 3: Data Management */}
          <div>
            <h2 className="text-lg font-serif font-bold text-brand-text-primary mb-3">
              Database Management
            </h2>
            <p className="text-brand-text-secondary text-xs mb-4">
              Manually export a full backup of all your projects and settings, or import a
              previously exported database snapshot.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleExport}
                className="w-full bg-brand-primary hover:bg-blue-700 text-white font-medium text-sm py-2.5 px-4 rounded-lg shadow-sm hover:shadow transition duration-150 cursor-pointer text-center"
              >
                Export All Data
              </button>
              <button
                onClick={handleImport}
                className="w-full bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 font-medium text-sm py-2.5 px-4 rounded-lg transition duration-150 cursor-pointer text-center"
              >
                Import / Restore
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
