import { Framework } from '../../types'

export const classicThreeAct: Framework = {
  id: 'three-act',
  name: 'Classic 3 Act Structure',
  description:
    'The foundational narrative structure dividing a story into Setup, Confrontation, and Resolution. Clean, balanced, and universal.',
  milestoneTemplates: [
    {
      order: 1,
      title: 'Ordinary World / Setup',
      whatItIs:
        'Establishes the protagonist’s ordinary life, relationships, and environment before the story takes off.',
      whyItMatters:
        'Provides a baseline of normalcy so readers understand what is at stake when the conflict begins.',
      promptTemplate:
        'Show {protagonist} in their ordinary life. What is their main struggle, and what do they lack that they don’t yet realize?',
      tier2Question:
        'What is the primary flaw or blind spot of {protagonist} in this starting state?'
    },
    {
      order: 2,
      title: 'Plot Point 1',
      whatItIs:
        'An event that disrupts the ordinary world and forces the protagonist out of their comfort zone, crossing the threshold into the second act.',
      whyItMatters:
        'Propels the narrative forward and locks the protagonist onto a path they cannot turn back from.',
      promptTemplate:
        'What incident forces {protagonist} to leave their ordinary world behind? How do they react to this call to action, and what new goal do they form?',
      tier2Question:
        'Is the choice to cross the threshold driven by external force or an internal decision by {protagonist}?'
    },
    {
      order: 3,
      title: 'Rising Action / Midpoint',
      whatItIs:
        'The protagonist encounters obstacles and learns the rules of their new world. The Midpoint shifts the story from reactive to active.',
      whyItMatters:
        'Builds tension and deepens the conflict. The Midpoint usually changes the stakes from survival to a proactive battle.',
      promptTemplate:
        'How does {protagonist} struggle with new obstacles? What happens at the Midpoint that shifts their strategy or raises the stakes in their conflict with {antagonist}?',
      tier2Question:
        'How does {protagonist} shift from defending against threats to proactively attacking the problem?'
    },
    {
      order: 4,
      title: 'Plot Point 2 / Crisis',
      whatItIs:
        'A major defeat that makes victory seem impossible. The protagonist is at their lowest point, forced to confront their internal flaw.',
      whyItMatters:
        'Forces the protagonist to change, enabling them to discover the true key to resolving the conflict.',
      promptTemplate:
        'What devastating blow from {antagonist} leaves {protagonist} at their absolute lowest? How do they find the strength to try one last time?',
      tier2Question:
        'What crucial lesson does {protagonist} learn during this crisis about themselves?'
    },
    {
      order: 5,
      title: 'The Climax',
      whatItIs:
        'The ultimate confrontation between the protagonist and the opposing force, resolving the main conflict of the story.',
      whyItMatters:
        'The peak emotional and action point where the main dramatic question is answered.',
      promptTemplate:
        'Describe the final battle or decisive confrontation. How does {protagonist} defeat {antagonist} using what they have learned?',
      tier2Question:
        'Does the climax resolve both the external plot and the internal character arc of {protagonist}?'
    },
    {
      order: 6,
      title: 'Resolution',
      whatItIs:
        'The aftermath of the climax. A new state of balance is established, showing how the characters have been changed.',
      whyItMatters: 'Provides closure, showing the lasting impact of the journey.',
      promptTemplate:
        'What does the new world look like for {protagonist}? How does this status quo compare to the opening setup?',
      tier2Question:
        'In what way has {protagonist} grown or transformed compared to the beginning of the story?'
    }
  ]
}
