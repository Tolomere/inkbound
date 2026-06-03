import { contextBridge, ipcRenderer } from 'electron'

// Expose standard electron APIs if context isolation is enabled
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', {
      process: {
        versions: process.versions
      }
    })

    contextBridge.exposeInMainWorld('electronStore', {
      getStatus: () => ipcRenderer.invoke('store:getStatus'),
      get: (key: string) => ipcRenderer.invoke('store:get', key),
      set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
      restore: () => ipcRenderer.invoke('store:restore'),
      reset: () => ipcRenderer.invoke('store:reset'),
      export: () => ipcRenderer.invoke('store:export'),
      import: () => ipcRenderer.invoke('store:import'),
      selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
      exportRecord: (project: unknown) => ipcRenderer.invoke('project:exportRecord', project),
      onSettingsMenu: (callback: () => void) => {
        const subscription = (): void => callback()
        ipcRenderer.on('menu:navigate-to-settings', subscription)
        return (): void => {
          ipcRenderer.removeListener('menu:navigate-to-settings', subscription)
        }
      }
    })

    contextBridge.exposeInMainWorld('llm', {
      generate: (prompt: string) => ipcRenderer.invoke('llm:generate', prompt),
      testConnection: (provider: string) => ipcRenderer.invoke('llm:testConnection', provider)
    })

    contextBridge.exposeInMainWorld('logger', {
      log: (level: string, context: string, message: string, detail?: unknown) =>
        ipcRenderer.send('logger:log', level, context, message, detail),
      getLogPath: () => ipcRenderer.invoke('logger:getLogPath'),
      readLogs: () => ipcRenderer.invoke('logger:readLogs')
    })
  } catch (error) {
    console.error('Error binding preload contextBridge:', error)
  }
} else {
  // Fallback for non-isolated context
  // @ts-ignore (define in dts)
  window.electron = {
    process: {
      versions: process.versions
    }
  }
  // @ts-ignore (define in dts)
  window.electronStore = {
    getStatus: () => ipcRenderer.invoke('store:getStatus'),
    get: (key: string) => ipcRenderer.invoke('store:get', key),
    set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
    restore: () => ipcRenderer.invoke('store:restore'),
    reset: () => ipcRenderer.invoke('store:reset'),
    export: () => ipcRenderer.invoke('store:export'),
    import: () => ipcRenderer.invoke('store:import'),
    selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
    exportRecord: (project: unknown) => ipcRenderer.invoke('project:exportRecord', project),
    onSettingsMenu: (callback: () => void) => {
      const subscription = (): void => callback()
      ipcRenderer.on('menu:navigate-to-settings', subscription)
      return (): void => {
        ipcRenderer.removeListener('menu:navigate-to-settings', subscription)
      }
    }
  }

  // @ts-ignore (define in dts)
  window.llm = {
    generate: (prompt: string) => ipcRenderer.invoke('llm:generate', prompt),
    testConnection: (provider: string) => ipcRenderer.invoke('llm:testConnection', provider)
  }

  // @ts-ignore (define in dts)
  window.logger = {
    log: (level: string, context: string, message: string, detail?: unknown) =>
      ipcRenderer.send('logger:log', level, context, message, detail),
    getLogPath: () => ipcRenderer.invoke('logger:getLogPath'),
    readLogs: () => ipcRenderer.invoke('logger:readLogs')
  }
}
