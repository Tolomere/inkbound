import { Project, Reward } from '../types'
import { allRewardTemplates } from '../data/rewards'
import { substituteTemplate } from './templateEngine'

/**
 * Selects a reward for a completed milestone.
 * Automatically rotates types (avoids repeating the last type)
 * and biases towards specific types depending on story progress.
 */
export function selectReward(project: Project, currentMilestoneId: string): Reward {
  const completedMilestones = project.milestones.filter((m) => m.status === 'complete')
  const completedCount = completedMilestones.length
  const totalCount = project.milestones.length
  const progress = totalCount > 0 ? completedCount / totalCount : 0

  // Find last 3 rewarded types
  const lastRewards: Reward[] = project.milestones
    .filter((m) => m.rewardUnlocked)
    .map((m) => m.rewardUnlocked!)
    .slice(-3)

  const lastTypes = lastRewards.map((r) => r.type)
  const lastType = lastTypes[lastTypes.length - 1]

  const types: ('complication-card' | 'character-prompt' | 'world-detail')[] = [
    'complication-card',
    'character-prompt',
    'world-detail'
  ]

  // Set weights based on project progress
  // early -> complication cards
  // mid -> character prompts
  // late -> world details
  const weights: Record<string, number> = {
    'complication-card': 1,
    'character-prompt': 1,
    'world-detail': 1
  }

  if (progress < 0.35) {
    weights['complication-card'] = 5
    weights['character-prompt'] = 2
    weights['world-detail'] = 1
  } else if (progress < 0.7) {
    weights['complication-card'] = 1
    weights['character-prompt'] = 5
    weights['world-detail'] = 2
  } else {
    weights['complication-card'] = 1
    weights['character-prompt'] = 2
    weights['world-detail'] = 5
  }

  // Penalty: weight to 0 if same type was given twice in a row,
  // or at least heavily penalize repeating the last type.
  if (lastType && weights[lastType] !== undefined) {
    weights[lastType] = 0 // Avoid repeating the last type
  }

  // Filter candidates with non-zero weight
  let candidates = types.filter((t) => weights[t] > 0)
  if (candidates.length === 0) {
    candidates = types // Fallback
  }

  // Select weighted type
  const totalWeight = candidates.reduce((sum, t) => sum + weights[t], 0)
  let random = Math.random() * totalWeight
  let chosenType = candidates[0]

  for (const t of candidates) {
    random -= weights[t]
    if (random <= 0) {
      chosenType = t
      break
    }
  }

  // Get templates for chosen type
  const templates = allRewardTemplates[chosenType]
  const template = templates[Math.floor(Math.random() * templates.length)]

  // Generate ID
  const id = `reward-${Math.random().toString(36).substring(2, 9)}`

  return {
    id,
    type: chosenType,
    title: template.title,
    content: substituteTemplate(template.content, {
      protagonist: project.protagonist.name,
      genre: project.genre,
      antagonist: project.antagonizingForce
    }),
    milestoneId: currentMilestoneId,
    unlockedAt: new Date().toISOString()
  }
}
