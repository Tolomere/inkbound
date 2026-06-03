/* eslint-disable @typescript-eslint/no-explicit-any */
// Registry of migration functions, keyed by target version.
// Example: migrations[2] migrates from v1 to v2.
export const migrations: Record<number, (oldStore: any) => any> = {
  // If future schema updates are needed, define them here:
  // 2: (oldStore) => ({ ...oldStore, newField: 'default' })
}

export function runMigrations(storeData: any, targetVersion: number): any {
  let currentData = JSON.parse(JSON.stringify(storeData)) // Deep clone
  let currentVersion = currentData.schemaVersion || 0

  if (currentVersion === targetVersion) {
    return currentData
  }

  while (currentVersion < targetVersion) {
    const nextVersion = currentVersion + 1
    const migrationFn = migrations[nextVersion]

    if (migrationFn) {
      currentData = migrationFn(currentData)
    }

    currentData.schemaVersion = nextVersion
    currentVersion = nextVersion
  }

  return currentData
}
