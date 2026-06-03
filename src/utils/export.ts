import { Project } from '../types'
import { getDurationLabel } from './durationLabel'

/**
 * Generates a clean, comprehensive Markdown record of the writer's completed story.
 */
export function generateJourneyRecordMarkdown(project: Project): string {
  const completedCount = project.milestones.filter((m) => m.status === 'complete').length
  const totalCount = project.milestones.length

  const durationMs =
    project.completedAt && project.createdAt
      ? new Date(project.completedAt).getTime() - new Date(project.createdAt).getTime()
      : 0
  const durationLabel = durationMs > 0 ? getDurationLabel(durationMs) : 'A quick sprint'

  let md = `# Journey Record: ${project.title}\n\n`

  md += `## Project Overview\n`
  md += `- **Genre:** ${project.genre}\n`
  md += `- **Framework:** ${project.framework} (${completedCount}/${totalCount} Milestones Completed)\n`
  md += `- **Status:** ${project.status.toUpperCase()}\n`
  md += `- **Created At:** ${new Date(project.createdAt).toLocaleDateString()}\n`
  if (project.completedAt) {
    md += `- **Completed At:** ${new Date(project.completedAt).toLocaleDateString()}\n`
    md += `- **Writing Duration:** ${durationLabel}\n`
  }
  md += `- **Premise:** ${project.premise}\n`
  md += `- **Protagonist:** ${project.protagonist.name} — ${project.protagonist.description}\n`
  md += `- **Antagonizing Force:** ${project.antagonizingForce}\n\n`

  if (project.closingPromptAnswer) {
    md += `## Final Reflection\n`
    md += `*What surprised you most about this story?*\n`
    md += `> ${project.closingPromptAnswer}\n\n`
  }

  md += `## Story Codex Summary\n`
  md += `### Protagonist Arc\n`
  md += `- **Overall Agency:** ${project.storyState.protagonistTendency.toUpperCase()} (${project.storyState.activeChoiceCount} active choices vs. ${project.storyState.reactiveChoiceCount} reactive choices)\n`

  md += `\n**Character Gains:**\n`
  if (project.storyState.gainsList.length > 0) {
    project.storyState.gainsList.forEach((item) => {
      md += `- ${item}\n`
    })
  } else {
    md += `*No character gains logged.*\n`
  }

  md += `\n**Character Losses:**\n`
  if (project.storyState.lossList.length > 0) {
    project.storyState.lossList.forEach((item) => {
      md += `- ${item}\n`
    })
  } else {
    md += `*No character losses logged.*\n`
  }

  md += `\n**Key Decisions Made:**\n`
  if (project.storyState.decisionsList.length > 0) {
    project.storyState.decisionsList.forEach((item) => {
      md += `- ${item}\n`
    })
  } else {
    md += `*No decisions logged.*\n`
  }

  md += `\n### Antagonist Evolution\n`
  if (project.storyState.antagonistEvolution.length > 0) {
    project.storyState.antagonistEvolution.forEach((item) => {
      md += `- ${item}\n`
    })
  } else {
    md += `*No antagonist relationship notes logged.*\n`
  }

  md += `\n### Thematic Threads\n`
  if (project.storyState.thematicThreads.length > 0) {
    md += `- ${project.storyState.thematicThreads.join(', ')}\n`
  } else {
    md += `*No recurring themes logged.*\n`
  }

  if (project.storyState.warmUpNotes.length > 0) {
    md += `\n### Warm-Up Notes\n`
    project.storyState.warmUpNotes.forEach((note, idx) => {
      md += `${idx + 1}. *"${note}"*\n`
    })
  }

  md += `\n## Milestone Quest Log\n\n`
  project.milestones.forEach((m) => {
    md += `### [Quest ${m.order}] ${m.title} — ${m.status.toUpperCase()}\n`
    md += `* **What it is:** ${m.whatItIs}\n`
    md += `* **Why it matters:** ${m.whyItMatters}\n`
    md += `* **Resolved Prompt:** ${m.resolvedPrompt || m.promptTemplate}\n`

    if (m.completedAt) {
      md += `* **Completed On:** ${new Date(m.completedAt).toLocaleDateString()}\n`
    }

    if (m.checkInAnswers && m.checkInAnswers.answers.length > 0) {
      md += `\n**Check-In Answers:**\n`
      m.checkInAnswers.answers.forEach((a) => {
        md += `  - **Q:** *"${a.question}"*\n`
        md += `    **A:** ${a.answer}\n`
      })
    }

    if (m.rewardUnlocked) {
      md += `\n**Reward Unlocked:** ${m.rewardUnlocked.title} (${m.rewardUnlocked.type})\n`
      md += `> ${m.rewardUnlocked.content}\n`
    }

    md += `\n---\n\n`
  })

  return md
}
