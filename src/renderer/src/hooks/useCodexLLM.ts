import { useState } from 'react'
import { Project } from '../../../types'

interface UseCodexLLMResult {
  generateAnswer: (project: Project, query: string) => Promise<string>
  isGenerating: boolean
  error: string | null
}

export function useCodexLLM(): UseCodexLLMResult {
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateAnswer = async (project: Project, query: string): Promise<string> => {
    setIsGenerating(true)
    setError(null)
    try {
      const completedMilestones = project.milestones.filter((m) => m.status === 'complete')

      const milestoneSummary = completedMilestones
        .map((m) => {
          const answers =
            m.checkInAnswers?.answers.map((a) => `- ${a.question}\n  ${a.answer}`).join('\n') ||
            'No answers.'
          return `Milestone: ${m.title}\n${answers}`
        })
        .join('\n\n')

      const systemPrompt = `You are a story coach assistant with access to a writer's Story State —
a structured record of their story's progress. Answer their question using
only what is present in the Story State. Do not invent details not in the
data. Keep answers to 2–4 sentences. Never suggest the writer change their
story — only reflect back what they have already established.

Project Meta:
Title: ${project.title}
Premise: ${project.premise}
Protagonist: ${project.protagonist.name} - ${project.protagonist.description}
Antagonizing Force: ${project.antagonizingForce}

Story State:
${JSON.stringify(project.storyState, null, 2)}

Completed Milestones:
${milestoneSummary}

Writer's Query: ${query}`

      const answer = await window.llm.generate(systemPrompt)
      return answer
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      setError(errorMsg)
      throw err
    } finally {
      setIsGenerating(false)
    }
  }

  return {
    generateAnswer,
    isGenerating,
    error
  }
}
