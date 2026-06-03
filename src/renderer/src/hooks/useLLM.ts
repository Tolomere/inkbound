import { useCallback } from 'react'
import { Project, CheckInAnswers, Reward } from '../../../types'

export function useLLM(): {
  generateReward: (
    project: Project,
    answers: CheckInAnswers
  ) => Promise<Omit<Reward, 'id' | 'milestoneId' | 'unlockedAt'> | undefined>
} {
  const generateReward = useCallback(
    async (
      project: Project,
      answers: CheckInAnswers
    ): Promise<Omit<Reward, 'id' | 'milestoneId' | 'unlockedAt'> | undefined> => {
      try {
        const activeMilestone = project.milestones.find((m) => m.id === answers.milestoneId)
        if (!activeMilestone) return undefined

        const checkInContext = answers.answers
          .map((a) => `Q: ${a.question}\nA: ${a.answer}`)
          .join('\n\n')

        const prompt = `You are a creative writing assistant for a ${project.genre} story.
The premise is: ${project.premise}
The protagonist is: ${project.protagonist.name} - ${project.protagonist.description}
The antagonizing force is: ${project.antagonizingForce}

The writer just completed the milestone: "${activeMilestone.title}"
Their check-in answers are:
${checkInContext}

Based on this, generate a creative reward for the writer. This can be a 'complication-card' (a sudden plot twist or problem), a 'character-prompt' (a deep question about the protagonist), or a 'world-detail' (a new piece of lore).

Return ONLY a valid JSON object in the following format, with no markdown formatting or other text:
{
  "type": "complication-card" | "character-prompt" | "world-detail",
  "title": "A short, punchy title",
  "content": "The actual text of the reward, addressing the writer's story directly. Max 3 sentences."
}
`
        const resultText = await window.llm.generate(prompt)

        // Attempt to parse json. Sometimes models wrap it in markdown like ```json ... ```
        const cleanedText = resultText
          .replace(/```json/gi, '')
          .replace(/```/g, '')
          .trim()
        const parsed = JSON.parse(cleanedText)

        if (parsed && parsed.title && parsed.type && parsed.content) {
          return {
            title: parsed.title,
            type: parsed.type,
            content: parsed.content
          } as Omit<Reward, 'id' | 'milestoneId' | 'unlockedAt'>
        }
        return undefined
      } catch (err) {
        console.error('Failed to generate AI reward', err)
        return undefined
      }
    },
    []
  )

  return { generateReward }
}
