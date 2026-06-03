import { Genre } from '../types'

/**
 * Generates an auto-title in the format "[Protagonist Name]'s [Genre]"
 */
export function generateAutoTitle(protagonistName: string, genre: Genre): string {
  const name = protagonistName && protagonistName.trim() ? protagonistName.trim() : 'Unnamed'
  return `${name}'s ${genre}`
}
