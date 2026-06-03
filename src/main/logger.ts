import { app, ipcMain } from 'electron'
import * as fs from 'fs'
import * as path from 'path'
import { getStore } from '../electron/store'

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'

let logStream: fs.WriteStream | null = null
let logFilePath = ''

export function initLogger(): void {
  try {
    const userDataPath = app.getPath('userData')
    const logDir = path.join(userDataPath, 'logs')
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true })
    }

    logFilePath = path.join(logDir, 'inkbound.log')

    // Handle log file rotation (max 5MB, archive to inkbound.log.old)
    if (fs.existsSync(logFilePath)) {
      try {
        const stats = fs.statSync(logFilePath)
        if (stats.size > 5 * 1024 * 1024) {
          const oldPath = path.join(logDir, 'inkbound.log.old')
          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath)
          }
          fs.renameSync(logFilePath, oldPath)
        }
      } catch (rotationErr) {
        console.error('Failed to rotate log file:', rotationErr)
      }
    }

    logStream = fs.createWriteStream(logFilePath, { flags: 'a', encoding: 'utf-8' })
    log('INFO', 'Main', `Inkbound Logger Initialized. App Version: ${app.getVersion()}`)
  } catch (err) {
    console.error('Failed to initialize logger:', err)
  }
}

const LEVEL_VALUES: Record<LogLevel, number> = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3
}

export function log(level: LogLevel, context: string, message: string, detail?: unknown): void {
  // Determine configured log level
  let configuredLevel: LogLevel = 'INFO'
  try {
    const store = getStore()
    if (store) {
      const settings = store.get('settings')
      if (settings && settings.logLevel) {
        configuredLevel = settings.logLevel as LogLevel
      }
    }
  } catch {
    // Fallback if store is not fully initialized during startup
  }

  const incomingVal = LEVEL_VALUES[level] ?? 1
  const configuredVal = LEVEL_VALUES[configuredLevel] ?? 1

  if (incomingVal < configuredVal) {
    return // Skip logging due to log level filter settings
  }

  const timestamp = new Date().toISOString()
  let detailStr = ''

  if (detail !== undefined && detail !== null) {
    if (detail instanceof Error) {
      detailStr = `\n${detail.stack || detail.message}`
    } else if (typeof detail === 'object') {
      try {
        detailStr = `\n${JSON.stringify(detail, null, 2)}`
      } catch {
        detailStr = `\n[Unserializable Object]`
      }
    } else {
      detailStr = `\n${String(detail)}`
    }
  }

  const logLine = `[${timestamp}] [${level}] [${context}] ${message}${detailStr}\n`

  // Console output for development mode
  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    const formattedMsg = `[${level}] [${context}] ${message}`
    if (level === 'ERROR') {
      console.error(formattedMsg, detail ?? '')
    } else if (level === 'WARN') {
      console.warn(formattedMsg, detail ?? '')
    } else {
      console.log(formattedMsg, detail ?? '')
    }
  }

  if (logStream) {
    try {
      logStream.write(logLine)
    } catch (writeErr) {
      console.error('Failed to write to log file:', writeErr)
    }
  }
}

export function registerLoggerIPCHandlers(): void {
  // Listen for logs from renderer
  ipcMain.on(
    'logger:log',
    (_event, level: LogLevel, context: string, message: string, detail?: unknown) => {
      log(level, context, message, detail)
    }
  )

  // Get log path
  ipcMain.handle('logger:getLogPath', () => {
    return logFilePath
  })

  // Read logs
  ipcMain.handle('logger:readLogs', async () => {
    try {
      if (fs.existsSync(logFilePath)) {
        const content = fs.readFileSync(logFilePath, 'utf-8')
        const lines = content.split('\n')
        // Return last 200 lines
        return lines.slice(-200).join('\n')
      }
      return 'No logs found.'
    } catch (err: unknown) {
      const error = err as Error
      return `Failed to read logs: ${error.message || error}`
    }
  })
}

export function hookProcessErrors(): void {
  process.on('uncaughtException', (error) => {
    log('ERROR', 'UncaughtException', 'Unhandled exception in main process', error)
  })

  process.on('unhandledRejection', (reason) => {
    log('ERROR', 'UnhandledRejection', 'Unhandled promise rejection in main process', reason)
  })
}
