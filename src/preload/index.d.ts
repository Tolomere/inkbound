export {}

declare global {
  interface Window {
    electron: {
      process: {
        versions: Record<string, string>
      }
    }
    electronStore: {
      getStatus: () => Promise<{ valid: boolean; hasBackup: boolean; errorReason: string }>
      get: (key: string) => Promise<unknown>
      set: (key: string, value: unknown) => Promise<boolean>
      restore: () => Promise<{ success: boolean; error?: string }>
      reset: () => Promise<{ success: boolean; error?: string }>
      export: () => Promise<boolean>
      import: () => Promise<boolean>
      selectFolder: () => Promise<string | null>
      exportRecord: (project: unknown) => Promise<boolean>
      onSettingsMenu: (callback: () => void) => () => void
    }
    llm: {
      generate: (prompt: string) => Promise<string>
      testConnection: (provider: string) => Promise<{ success: boolean; message: string }>
    }
    logger: {
      log: (
        level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG',
        context: string,
        message: string,
        detail?: unknown
      ) => void
      getLogPath: () => Promise<string>
      readLogs: () => Promise<string>
    }
  }
}
