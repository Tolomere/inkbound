import { complicationCards } from './complication-cards'
import { characterPrompts } from './character-prompts'
import { worldDetails } from './world-details'

export * from './complication-cards'
export * from './character-prompts'
export * from './world-details'

export const allRewardTemplates = {
  'complication-card': complicationCards,
  'character-prompt': characterPrompts,
  'world-detail': worldDetails
}
