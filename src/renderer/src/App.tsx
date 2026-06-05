import React, { useEffect, useState } from 'react'
import { HashRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useSettingsStore } from '../../store/settingsStore'
import { useProjectStore } from '../../store/projectStore'
import { useUIStore } from '../../store/uiStore'

// Import Pages
import WelcomeScreenPage from './pages/WelcomeScreenPage'
import QuestBoardPage from './pages/QuestBoardPage'
import ProjectSetupPage from './pages/ProjectSetupPage'
import ProjectEditPage from './pages/ProjectEditPage'
import CustomFrameworkEditorPage from './pages/CustomFrameworkEditorPage'
import ActiveQuestPage from './pages/ActiveQuestPage'
import SettingsPage from './pages/SettingsPage'
import StoreErrorPage from './pages/StoreErrorPage'

function AppBootstrap(): React.JSX.Element {
  const navigate = useNavigate()
  const welcomeDismissed = useUIStore((state) => state.welcomeDismissed)
  const theme = useSettingsStore((state) => state.settings.theme) || 'light'

  const hydrateSettings = useSettingsStore((state) => state.hydrate)
  const hydrateProjects = useProjectStore((state) => state.hydrate)

  const [storeStatus, setStoreStatus] = useState<{
    loading: boolean
    valid: boolean
    hasBackup: boolean
    errorReason: string
  }>({
    loading: true,
    valid: true,
    hasBackup: false,
    errorReason: ''
  })

  useEffect(() => {
    async function bootstrapStore(): Promise<void> {
      try {
        // Query store integrity status
        const status = await window.electronStore.getStatus()

        if (!status.valid) {
          setStoreStatus({
            loading: false,
            valid: false,
            hasBackup: status.hasBackup,
            errorReason: status.errorReason
          })
          navigate('/store-error', { replace: true })
          return
        }

        // Hydrate stores from electron-store
        await hydrateSettings()
        await hydrateProjects()

        setStoreStatus({
          loading: false,
          valid: true,
          hasBackup: status.hasBackup,
          errorReason: ''
        })
      } catch (err: unknown) {
        const error = err as Error
        console.error('Bootstrap store failed:', error)
        setStoreStatus({
          loading: false,
          valid: false,
          hasBackup: false,
          errorReason: error.message || 'Unexpected initialization error.'
        })
        navigate('/store-error', { replace: true })
      }
    }

    bootstrapStore()
  }, [hydrateSettings, hydrateProjects, navigate])

  // Sync theme with DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  // Hook Menu Accelerator for Ctrl+, (Settings)
  useEffect(() => {
    if (!storeStatus.loading && storeStatus.valid) {
      const unsubscribe = window.electronStore.onSettingsMenu(() => {
        navigate('/settings')
      })
      return (): void => {
        if (unsubscribe) unsubscribe()
      }
    }
    return undefined
  }, [storeStatus.loading, storeStatus.valid, navigate])

  if (storeStatus.loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-brand-bg select-none">
        <div className="text-center">
          {/* Logo representation */}
          <div className="w-12 h-12 bg-brand-primary rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white text-xl">✒️</span>
          </div>
          <h2 className="text-lg font-serif font-bold text-brand-text-primary animate-pulse">
            Loading Inkbound...
          </h2>
          <p className="text-[10px] text-brand-text-secondary font-medium tracking-wider uppercase mt-1">
            Setting up your writing space
          </p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Recovery Route */}
      <Route
        path="/store-error"
        element={
          <StoreErrorPage
            hasBackup={storeStatus.hasBackup}
            errorReason={storeStatus.errorReason}
            onReload={() => {
              window.location.reload()
            }}
          />
        }
      />

      {/* Onboarding Welcome Landing */}
      <Route path="/welcome" element={<WelcomeScreenPage />} />

      {/* Primary Dashboard */}
      <Route
        path="/"
        element={welcomeDismissed ? <QuestBoardPage /> : <Navigate to="/welcome" replace />}
      />

      {/* Setup Wizard Routes */}
      <Route path="/new" element={<ProjectSetupPage />} />
      <Route path="/new/custom-framework" element={<CustomFrameworkEditorPage />} />

      {/* Active Writing Workspace */}
      <Route path="/project/:id" element={<ActiveQuestPage />} />
      <Route path="/project/:id/edit" element={<ProjectEditPage />} />

      {/* Settings Panel */}
      <Route path="/settings" element={<SettingsPage />} />
    </Routes>
  )
}

function App(): React.JSX.Element {
  return (
    <HashRouter>
      <AppBootstrap />
    </HashRouter>
  )
}

export default App
