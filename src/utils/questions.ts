import { Project, Milestone, StoryState, Question } from '../types'
import { getTier1Questions } from '../data/questions/tier1'
import { frameworks } from '../data/frameworks'
import { substituteTemplate } from './templateEngine'

/**
 * Assembles the check-in questions for a milestone completion.
 */
export function assembleCheckInQuestions(
  project: Project,
  milestone: Milestone,
  storyState: StoryState
): Question[] {
  const questions: Question[] = []

  // Tier 1: Universal — Always ask
  const t1 = getTier1Questions()
  questions.push(
    ...t1.map((q) => ({
      ...q,
      // Personalize if needed (though Tier 1 is usually generic)
      question: substituteTemplate(q.question, {
        protagonist: project.protagonist.name,
        genre: project.genre,
        antagonist: project.antagonizingForce
      })
    }))
  )

  // Tier 2: Framework-specific (skip if milestone isCustom or framework is custom)
  if (!milestone.isCustom && project.framework !== 'custom') {
    const frameworkDef = frameworks[project.framework]
    if (frameworkDef) {
      // Find the milestone template that matches this order (or original order)
      const targetOrder =
        milestone.originalTemplateOrder !== undefined
          ? milestone.originalTemplateOrder
          : milestone.order

      const template = frameworkDef.milestoneTemplates.find((t) => t.order === targetOrder)
      if (template && template.tier2Question) {
        questions.push({
          questionId: `t2-${milestone.id}`,
          tier: 2,
          question: substituteTemplate(template.tier2Question, {
            protagonist: project.protagonist.name,
            genre: project.genre,
            antagonist: project.antagonizingForce
          })
        })
      }
    }
  }

  // Tier 3: Story-specific — only if 2+ milestones already completed
  const completedMilestones = project.milestones.filter((m) => m.status === 'complete')
  if (completedMilestones.length >= 2) {
    const tier3Question = buildTier3Question(project, storyState)
    if (tier3Question) {
      questions.push(tier3Question)
    }
  }

  return questions
}

/**
 * Builds a story-specific Tier 3 question based on analysis of the StoryState
 */
function buildTier3Question(project: Project, storyState: StoryState): Question | null {
  const protagonist = project.protagonist.name
  const antagonist = project.antagonizingForce

  // 1. Check for reactive protagonist pattern
  if (storyState.protagonistTendency === 'reactive') {
    return {
      questionId: 't3-reactive-agency',
      tier: 3,
      question: substituteTemplate(
        'Based on recent beats, {protagonist} has been acting reactively. What active choice does {protagonist} make in this section to push back or take control?',
        { protagonist, antagonist }
      )
    }
  }

  // 2. Check for recurring thematic threads
  if (storyState.thematicThreads && storyState.thematicThreads.length > 0) {
    // Grab the first or most recent thematic thread
    const thread = storyState.thematicThreads[0]
    return {
      questionId: 't3-thematic-thread',
      tier: 3,
      question: substituteTemplate(
        `The concept of "${thread}" has emerged in your check-ins. How does this theme manifest or deepen in this specific milestone?`,
        { protagonist, antagonist }
      )
    }
  }

  // 3. Draw from warm-up notes if available
  if (storyState.warmUpNotes && storyState.warmUpNotes.length > 0) {
    const lastNote = storyState.warmUpNotes[storyState.warmUpNotes.length - 1]
    // Shorten if extremely long
    const notePreview = lastNote.length > 60 ? `${lastNote.substring(0, 60)}...` : lastNote
    return {
      questionId: 't3-warmup-connection',
      tier: 3,
      question: substituteTemplate(
        `You previously noted: "${notePreview}". How does that thought or detail connect directly to what happens in this milestone?`,
        { protagonist, antagonist }
      )
    }
  }

  // 4. Default fallback referencing protagonist and antagonist
  return {
    questionId: 't3-conflict-clash',
    tier: 3,
    question: substituteTemplate(
      "How does {protagonist}'s struggle in this milestone raise the stakes of their inevitable confrontation with {antagonist}?",
      { protagonist, antagonist }
    )
  }
}
