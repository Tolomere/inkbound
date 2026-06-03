export function validateStore(data: unknown): { valid: boolean; reason?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, reason: 'Data is not an object or is empty' }
  }

  const obj = data as Record<string, unknown>
  if (typeof obj.schemaVersion !== 'number') {
    return { valid: false, reason: 'schemaVersion is missing or not a number' }
  }

  if (!Array.isArray(obj.projects)) {
    return { valid: false, reason: 'projects is missing or not an array' }
  }

  const settings = obj.settings as Record<string, unknown> | undefined
  if (!settings || typeof settings !== 'object') {
    return { valid: false, reason: 'settings is missing or not an object' }
  }

  // Check critical settings keys (verify settings is at least an object)
  // Specific keys will be merged with default values in settingsStore.ts hydration.
  return { valid: true }
}
