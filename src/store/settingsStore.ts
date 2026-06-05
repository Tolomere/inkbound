import { create } from 'zustand'
import { Settings } from '../types'

interface SettingsState {
  settings: Settings
  isHydrated: boolean
  hydrate: () => Promise<void>
  updateSettings: (updates: Partial<Settings>) => Promise<void>
  dismissSoftCapWarning: () => Promise<void>
}

const defaultSettings: Settings = {
  reEntryThresholdHours: 48,
  hasLaunchedBefore: false,
  softCapWarningDismissed: false,
  autoBackupFolder: null,
  autoBackupFrequency: 'weekly',
  llmProvider: null,
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaModel: '',
  lmStudioBaseUrl: 'http://localhost:1234',
  lmStudioModel: '',
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  openaiApiKey: '',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiModel: 'gpt-4o-mini',
  openrouterApiKey: '',
  openrouterModel: 'google/gemini-2.5-flash',
  enabledFrameworks: [
    'save-the-cat',
    'heros-journey',
    'mckee',
    'three-act',
    'fichtean-curve',
    'story-circle'
  ],
  logLevel: 'INFO',
  theme: 'light'
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: defaultSettings,
  isHydrated: false,

  hydrate: async () => {
    try {
      const storedSettings = await window.electronStore.get('settings')
      if (storedSettings) {
        set({ settings: { ...defaultSettings, ...storedSettings }, isHydrated: true })
      } else {
        // Initialize defaults in electron-store
        await window.electronStore.set('settings', defaultSettings)
        set({ settings: defaultSettings, isHydrated: true })
      }
    } catch (err) {
      console.error('Failed to hydrate settingsStore:', err)
      // Fallback: mark as hydrated to prevent loading lockups
      set({ isHydrated: true })
    }
  },

  updateSettings: async (updates) => {
    const newSettings = { ...get().settings, ...updates }
    set({ settings: newSettings })
    await window.electronStore.set('settings', newSettings)
  },

  dismissSoftCapWarning: async () => {
    const newSettings = { ...get().settings, softCapWarningDismissed: true }
    set({ settings: newSettings })
    await window.electronStore.set('settings', newSettings)
  }
}))
