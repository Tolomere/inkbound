/* eslint-disable @typescript-eslint/no-explicit-any */
import { app, dialog, BrowserWindow, safeStorage, ipcMain } from 'electron'
import * as path from 'path'
import * as fs from 'fs'
import Store from 'electron-store'
import { InkboundStore, Settings } from '../types'
import { validateStore } from '../utils/storeValidator'
import { runMigrations } from '../utils/migration'
import {
  getRollingBackupPath,
  writeRollingBackup,
  restoreFromBackup,
  autoBackupOnClose,
  autoBackupOnLaunch,
  exportAllData,
  importAllData
} from '../utils/backup'
import { generateJourneyRecordMarkdown } from '../utils/export'

export const storeStatus = {
  valid: true,
  hasBackup: false,
  errorReason: ''
}

// Default Settings
const defaultStore: InkboundStore = {
  schemaVersion: 1,
  projects: [],
  settings: {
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
}

const StoreClass = (typeof Store === 'function' ? Store : (Store as any).default) as typeof Store
let store: Store<InkboundStore>

export function getStore(): Store<InkboundStore> {
  return store
}

export function encryptApiKey(apiKey: string): string {
  if (!apiKey) return ''
  if (!safeStorage.isEncryptionAvailable()) {
    return apiKey
  }
  try {
    const encrypted = safeStorage.encryptString(apiKey)
    return encrypted.toString('base64')
  } catch (err) {
    console.error('Failed to encrypt API key:', err)
    return apiKey
  }
}

export function decryptApiKey(encryptedBase64: string): string {
  if (!encryptedBase64) return ''
  if (!safeStorage.isEncryptionAvailable()) {
    return encryptedBase64
  }
  try {
    const buffer = Buffer.from(encryptedBase64, 'base64')
    return safeStorage.decryptString(buffer)
  } catch (err) {
    console.error('Failed to decrypt API key:', err)
    return ''
  }
}

export function initStore(): void {
  const storePath = path.join(app.getPath('userData'), 'config.json')
  const backupPath = getRollingBackupPath(storePath)

  // Check if store file exists
  if (fs.existsSync(storePath)) {
    try {
      const dataStr = fs.readFileSync(storePath, 'utf-8')
      const data = JSON.parse(dataStr)

      const validation = validateStore(data)
      if (!validation.valid) {
        storeStatus.valid = false
        storeStatus.errorReason = validation.reason || 'Invalid store schema'
        storeStatus.hasBackup = fs.existsSync(backupPath)
        console.error('Store validation failed:', storeStatus.errorReason)
      } else {
        // Run migrations
        try {
          // 1. Write backup before migration
          writeRollingBackup(storePath)

          // 2. Run migrations
          const migratedData = runMigrations(data, defaultStore.schemaVersion)

          // 3. Re-save migrated data
          fs.writeFileSync(storePath, JSON.stringify(migratedData, null, 2), 'utf-8')
        } catch (migError: any) {
          console.error('Store migration failed, attempting backup rollback:', migError)
          try {
            if (fs.existsSync(backupPath)) {
              fs.copyFileSync(backupPath, storePath)
            }
          } catch (rollbackErr) {
            console.error('Failed to roll back to backup:', rollbackErr)
          }
          storeStatus.valid = false
          storeStatus.errorReason = `Migration failed: ${migError.message || migError}`
          storeStatus.hasBackup = fs.existsSync(backupPath)
        }
      }
    } catch (err: any) {
      storeStatus.valid = false
      storeStatus.errorReason = `Store file parse error: ${err.message || err}`
      storeStatus.hasBackup = fs.existsSync(backupPath)
    }
  }

  // If valid, initialize electron-store
  if (storeStatus.valid) {
    store = new StoreClass<InkboundStore>({
      defaults: defaultStore
    })

    // Process launch-time auto-backup
    const storeData = store.store
    autoBackupOnLaunch(storeData).then((updatedStore) => {
      if (updatedStore) {
        store.set(updatedStore)
      }
    })
  }
}

// Triggers periodic backup save on app close
export function saveCloseBackup(): void {
  if (store && storeStatus.valid) {
    const storeData = store.store
    autoBackupOnClose(storeData, app.getPath('userData'))
  }
}

export function decryptSettings(settings: Settings): Settings {
  const s = { ...settings }
  if (s.anthropicApiKey) s.anthropicApiKey = decryptApiKey(s.anthropicApiKey)
  if (s.geminiApiKey) s.geminiApiKey = decryptApiKey(s.geminiApiKey)
  if (s.openaiApiKey) s.openaiApiKey = decryptApiKey(s.openaiApiKey)
  if (s.openrouterApiKey) s.openrouterApiKey = decryptApiKey(s.openrouterApiKey)
  return s
}

export function encryptSettings(settings: Settings): Settings {
  const s = { ...settings }
  if (s.anthropicApiKey) s.anthropicApiKey = encryptApiKey(s.anthropicApiKey)
  if (s.geminiApiKey) s.geminiApiKey = encryptApiKey(s.geminiApiKey)
  if (s.openaiApiKey) s.openaiApiKey = encryptApiKey(s.openaiApiKey)
  if (s.openrouterApiKey) s.openrouterApiKey = encryptApiKey(s.openrouterApiKey)
  return s
}

export function registerStoreIPCHandlers(mainWindow: BrowserWindow): void {
  const storePath = path.join(app.getPath('userData'), 'config.json')

  // getStatus
  ipcMain.handle('store:getStatus', () => {
    return storeStatus
  })

  // get
  ipcMain.handle('store:get', (_event, key: string) => {
    if (!storeStatus.valid) {
      throw new Error('Store is in error state. Call store:restore or store:reset first.')
    }

    const value = store.get(key)

    // Decrypt key if retrieving settings
    if (key === 'settings' && value) {
      return decryptSettings(value as Settings)
    }

    return value
  })

  // set
  ipcMain.handle('store:set', (_event, key: string, value: any) => {
    if (!storeStatus.valid) {
      throw new Error('Store is in error state. Save blocked.')
    }

    if (key !== 'settings' && key !== 'projects') {
      throw new Error(
        `Invalid store key: ${key}. Only top-level 'settings' and 'projects' are allowed.`
      )
    }

    let valueToSave = value

    // Encrypt key if setting settings
    if (key === 'settings' && value) {
      valueToSave = encryptSettings(value as Settings)
    }

    store.set(key, valueToSave)

    // Write rolling backup immediately after save
    writeRollingBackup(storePath)
    return true
  })

  // restore
  ipcMain.handle('store:restore', () => {
    try {
      const data = restoreFromBackup(storePath)

      // Re-initialize store
      store = new StoreClass<InkboundStore>({
        defaults: defaultStore
      })
      store.store = data

      storeStatus.valid = true
      storeStatus.errorReason = ''
      storeStatus.hasBackup = true
      return { success: true }
    } catch (err: any) {
      console.error('Failed to restore from backup:', err)
      return { success: false, error: err.message || err }
    }
  })

  // reset (Start Fresh)
  ipcMain.handle('store:reset', () => {
    try {
      if (fs.existsSync(storePath)) {
        fs.unlinkSync(storePath)
      }
      const backupPath = getRollingBackupPath(storePath)
      if (fs.existsSync(backupPath)) {
        fs.unlinkSync(backupPath)
      }

      // Re-initialize store
      store = new StoreClass<InkboundStore>({
        defaults: defaultStore
      })

      storeStatus.valid = true
      storeStatus.errorReason = ''
      storeStatus.hasBackup = false
      return { success: true }
    } catch (err: any) {
      console.error('Failed to reset store:', err)
      return { success: false, error: err.message || err }
    }
  })

  // export
  ipcMain.handle('store:export', async () => {
    if (!storeStatus.valid) return false

    // Decrypt settings api key before exporting so user backup has standard readable text (or we can export as is)
    // Decrypting makes it easier to migrate between machines.
    const rawData = store.store
    const exportData = JSON.parse(JSON.stringify(rawData))
    if (exportData.settings) {
      exportData.settings = decryptSettings(exportData.settings)
    }

    return await exportAllData(mainWindow, exportData)
  })

  // import
  ipcMain.handle('store:import', async () => {
    try {
      const importedData = await importAllData(mainWindow)
      if (!importedData) return false

      // Encrypt API key in imported settings
      if (importedData.settings) {
        importedData.settings = encryptSettings(importedData.settings)
      }

      store.store = importedData
      writeRollingBackup(storePath)
      return true
    } catch (err: any) {
      console.error('Import failed:', err)
      await dialog.showErrorBox('Import Error', err.message || 'Invalid backup file.')
      return false
    }
  })

  // selectFolder (folder picker for auto-backup location)
  ipcMain.handle('dialog:selectFolder', async () => {
    const { filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Select Backup Folder',
      properties: ['openDirectory', 'createDirectory']
    })
    if (filePaths && filePaths.length > 0) {
      return filePaths[0]
    }
    return null
  })

  // exportRecord
  ipcMain.handle('project:exportRecord', async (_event, project: any) => {
    try {
      const completionDate = project.completedAt
        ? project.completedAt.split('T')[0]
        : new Date().toISOString().split('T')[0]

      const safeTitle = (project.title || 'Untitled').replace(/[<>:"/\\|?*]/g, '')
      const defaultFilename = `${safeTitle} - ${completionDate}.md`

      const { filePath } = await dialog.showSaveDialog(mainWindow, {
        title: 'Export Journey Record',
        defaultPath: defaultFilename,
        filters: [{ name: 'Markdown Files', extensions: ['md'] }]
      })

      if (!filePath) return false

      const mdContent = generateJourneyRecordMarkdown(project)
      fs.writeFileSync(filePath, mdContent, 'utf-8')
      return true
    } catch (err: any) {
      console.error('Failed to export journey record:', err)
      throw err
    }
  })
}
