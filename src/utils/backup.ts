import { dialog, BrowserWindow } from 'electron'
import * as fs from 'fs'
import * as path from 'path'
import { InkboundStore } from '../types'
import { validateStore } from './storeValidator'

// Rolling backup path helper
export function getRollingBackupPath(storePath: string): string {
  return `${storePath}.bak`
}

// Writes rolling backup after every successful store save
export function writeRollingBackup(storePath: string): void {
  try {
    if (fs.existsSync(storePath)) {
      const backupPath = getRollingBackupPath(storePath)
      fs.copyFileSync(storePath, backupPath)
    }
  } catch (err) {
    console.error('Failed to write rolling backup:', err)
  }
}

// Restores from rolling backup
export function restoreFromBackup(storePath: string): InkboundStore {
  const backupPath = getRollingBackupPath(storePath)
  if (!fs.existsSync(backupPath)) {
    throw new Error('Backup file does not exist')
  }

  const dataStr = fs.readFileSync(backupPath, 'utf-8')
  const data = JSON.parse(dataStr) as InkboundStore
  const validation = validateStore(data)
  if (!validation.valid) {
    throw new Error(`Backup file is invalid: ${validation.reason}`)
  }

  fs.copyFileSync(backupPath, storePath)
  return data
}

// Exports all data as JSON
export async function exportAllData(
  window: BrowserWindow,
  storeData: InkboundStore
): Promise<boolean> {
  const dateStr = new Date().toISOString().split('T')[0]
  const { filePath } = await dialog.showSaveDialog(window, {
    title: 'Export All Inkbound Data',
    defaultPath: `Inkbound-backup-${dateStr}.json`,
    filters: [{ name: 'JSON Files', extensions: ['json'] }]
  })

  if (!filePath) return false

  fs.writeFileSync(filePath, JSON.stringify(storeData, null, 2), 'utf-8')
  return true
}

// Imports all data from JSON
export async function importAllData(window: BrowserWindow): Promise<InkboundStore | null> {
  const { filePaths } = await dialog.showOpenDialog(window, {
    title: 'Import Inkbound Data Backup',
    filters: [{ name: 'JSON Files', extensions: ['json'] }],
    properties: ['openFile']
  })

  if (!filePaths || filePaths.length === 0) return null

  const filePath = filePaths[0]
  const dataStr = fs.readFileSync(filePath, 'utf-8')
  const data = JSON.parse(dataStr) as InkboundStore

  const validation = validateStore(data)
  if (!validation.valid) {
    throw new Error(`Selected file is not a valid Inkbound backup: ${validation.reason}`)
  }

  return data
}

// Runs auto backup on exit (close) - saves to a folder inside AppData
export function autoBackupOnClose(storeData: InkboundStore, userDataPath: string): void {
  try {
    const backupDir = path.join(userDataPath, 'auto-backups')
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true })
    }
    const backupPath = path.join(backupDir, 'Inkbound-close-backup.json')
    fs.writeFileSync(backupPath, JSON.stringify(storeData, null, 2), 'utf-8')
  } catch (err) {
    console.error('Failed to write close auto backup:', err)
  }
}

// Checks and runs auto backup on launch if overdue.
// Returns updated store data with updated backup timestamp, or null if no backup run.
export async function autoBackupOnLaunch(storeData: InkboundStore): Promise<InkboundStore | null> {
  const { autoBackupFolder, autoBackupFrequency, lastAutoBackupAt } = storeData.settings

  if (!autoBackupFolder || autoBackupFrequency === 'never') {
    return null
  }

  // Verify that the backup folder exists
  if (!fs.existsSync(autoBackupFolder)) {
    console.warn(`Auto-backup folder does not exist: ${autoBackupFolder}`)
    return null
  }

  // Check frequency
  const now = new Date()
  let isOverdue = false

  if (!lastAutoBackupAt) {
    isOverdue = true
  } else {
    const lastBackup = new Date(lastAutoBackupAt)
    const msDiff = now.getTime() - lastBackup.getTime()
    const hoursDiff = msDiff / (1000 * 60 * 60)

    if (autoBackupFrequency === 'daily' && hoursDiff >= 24) {
      isOverdue = true
    } else if (autoBackupFrequency === 'weekly' && hoursDiff >= 24 * 7) {
      isOverdue = true
    }
  }

  if (!isOverdue) {
    return null
  }

  try {
    const dateStr = now.toISOString().split('T')[0]
    const filename = `Inkbound-auto-backup-${dateStr}.json`
    const destPath = path.join(autoBackupFolder, filename)

    fs.writeFileSync(destPath, JSON.stringify(storeData, null, 2), 'utf-8')

    // Return updated store data containing the updated timestamp
    const updatedStore: InkboundStore = {
      ...storeData,
      settings: {
        ...storeData.settings,
        lastAutoBackupAt: now.toISOString()
      }
    }
    return updatedStore
  } catch (err) {
    console.error('Failed to run launch auto backup:', err)
    return null
  }
}
