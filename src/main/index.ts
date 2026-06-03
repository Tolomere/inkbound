import { app, shell, BrowserWindow, Menu } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { initStore, registerStoreIPCHandlers, saveCloseBackup } from '../electron/store'
import { registerLLMIPCHandlers } from './llm'
import { initLogger, registerLoggerIPCHandlers, hookProcessErrors } from './logger'

// Hook process-level crashes and initialize logging immediately
hookProcessErrors()
initLogger()

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    show: false,
    title: 'Inkbound',
    autoHideMenuBar: false, // Show menu for keyboard shortcuts
    icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    try {
      const parsedUrl = new URL(details.url)
      if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
        shell.openExternal(details.url)
      } else {
        console.warn('Blocked opening external URL with non-http/https protocol:', details.url)
      }
    } catch (err) {
      console.error('Failed to parse external URL:', details.url, err)
    }
    return { action: 'deny' }
  })

  // Register IPC handlers for store and LLM
  registerStoreIPCHandlers(mainWindow)
  registerLLMIPCHandlers()
  registerLoggerIPCHandlers()

  // Configure application menu with Ctrl+, shortcut for settings
  const menuTemplate = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Settings',
          accelerator: 'Ctrl+,',
          click: (): void => {
            mainWindow.webContents.send('menu:navigate-to-settings')
          }
        },
        { type: 'separator' as const },
        {
          label: 'Exit',
          click: (): void => {
            app.quit()
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' as const },
        { role: 'redo' as const },
        { type: 'separator' as const },
        { role: 'cut' as const },
        { role: 'copy' as const },
        { role: 'paste' as const },
        { role: 'selectAll' as const }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' as const },
        { role: 'forceReload' as const },
        { role: 'toggleDevTools' as const },
        { type: 'separator' as const },
        { role: 'resetZoom' as const },
        { role: 'zoomIn' as const },
        { role: 'zoomOut' as const },
        { type: 'separator' as const },
        { role: 'togglefullscreen' as const }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(menuTemplate)
  Menu.setApplicationMenu(menu)

  // HMR for renderer base on electron-vite cli.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// Initialize store and run migrations before window is created
app.whenReady().then(() => {
  // Initialize store and run schema validation / migrations
  initStore()

  // Set app user model id for windows
  electronApp.setAppUserModelId('com.inkbound')

  // Watch shortcuts in dev mode
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Trigger close backup on exit
app.on('will-quit', () => {
  saveCloseBackup()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
