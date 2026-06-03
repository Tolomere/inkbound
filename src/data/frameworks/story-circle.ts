import { Framework } from '../../types'

export const storyCircle: Framework = {
  id: 'story-circle',
  name: 'Story Circle',
  description:
    "Dan Harmon's 8-step circular narrative structure focusing on comfort, desire, adaptation, cost, return, and change.",
  milestoneTemplates: [
    {
      order: 1,
      title: '1. You (Comfort Zone)',
      whatItIs: 'Establish the protagonist in their familiar zone of comfort.',
      whyItMatters:
        'Gives the audience a character they can identify with in their starting state.',
      promptTemplate:
        'Introduce {protagonist} in their comfort zone. What makes them relatable or human, and what is their current normal life like?',
      tier2Question:
        'What aspect of {protagonist}’s comfort zone is holding them back from growing?'
    },
    {
      order: 2,
      title: '2. Need (Desire)',
      whatItIs:
        'The protagonist realizes something is missing or out of balance. They form a desire or need.',
      whyItMatters: 'Creates the narrative drive. Without a want, there is no journey.',
      promptTemplate:
        'What does {protagonist} want or need that forces them to look beyond their comfort zone? What is missing in their life?',
      tier2Question:
        'Is this a conscious want (external goal) or an unconscious need (internal growth)?'
    },
    {
      order: 3,
      title: '3. Go (Crossing)',
      whatItIs: 'The protagonist crosses the threshold into the special or unfamiliar world.',
      whyItMatters:
        'Commits the character to the adventure, shifting the setting and rules of the story.',
      promptTemplate:
        'How does {protagonist} enter the unfamiliar situation? What are their first impressions of this new, chaotic world?',
      tier2Question:
        'What is the biggest contrast between the new situation and {protagonist}’s comfort zone?'
    },
    {
      order: 4,
      title: '4. Search (Trials)',
      whatItIs:
        'The protagonist faces trials, adapts to the unfamiliar environment, and searches for their goal.',
      whyItMatters:
        'The training and adaptation phase. The character learns the skills needed to survive.',
      promptTemplate:
        'Describe how {protagonist} searches for their goal. What trials do they face, and how do they adapt to this new environment?',
      tier2Question:
        'What new habit, tool, or mindset does {protagonist} adopt to survive these trials?'
    },
    {
      order: 5,
      title: '5. Find (The Prize)',
      whatItIs:
        'The protagonist reaches the center of the circle and finds what they were looking for, but at a cost.',
      whyItMatters:
        'The midpoint realization. Getting the external want often reveals the true internal need.',
      promptTemplate:
        'How does {protagonist} get what they wanted? What did it cost them, and what does this discovery make them realize?',
      tier2Question:
        'Did finding this goal bring {protagonist} true happiness, or did it expose a new vulnerability?'
    },
    {
      order: 6,
      title: '6. Take (The Price)',
      whatItIs:
        'The protagonist pays a heavy price for their realization or prize and prepares to return.',
      whyItMatters:
        'Represents the moment of death and rebirth. The prize has a price, and they must pay it.',
      promptTemplate:
        'What heavy price does {protagonist} pay for taking their prize or making this choice? What do they lose to {antagonist}?',
      tier2Question: 'How does this loss prepare {protagonist} for their journey back to safety?'
    },
    {
      order: 7,
      title: '7. Return (Crossing Back)',
      whatItIs: 'The protagonist returns to the familiar world, carrying the lessons or the prize.',
      whyItMatters:
        'Re-entry into the ordinary world. The character brings change back to where they started.',
      promptTemplate:
        'Describe {protagonist}’s return to their familiar world. How do they cross back, and what has changed about the world or themselves?',
      tier2Question: 'How does the familiar world react to {protagonist}’s return?'
    },
    {
      order: 8,
      title: '8. Change (Growth)',
      whatItIs:
        'The protagonist is now back in their ordinary world, but they have changed and are capable of control.',
      whyItMatters: 'The completion of the arc. The character is now the master of both worlds.',
      promptTemplate:
        'Show {protagonist} in their new normalcy, changed by their journey. How are they different, and how do they exercise their new power or understanding?',
      tier2Question:
        'What is the final, most visible proof of {protagonist}’s internal transformation?'
    }
  ]
}
