import { Question } from '../../types'

export const tier1Questions: Question[] = [
  {
    questionId: 't1-plot-summary',
    tier: 1,
    question:
      'What actually happens in this section of your draft? Summarize the key plot movements.'
  },
  {
    questionId: 't1-character-emotion',
    tier: 1,
    question:
      'What is the primary emotional shift or choice your protagonist experiences in this beat?'
  }
]

export function getTier1Questions(): Question[] {
  return tier1Questions
}
