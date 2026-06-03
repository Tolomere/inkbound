import { Framework } from '../../types'

export const fichteanCurve: Framework = {
  id: 'fichtean-curve',
  name: 'Fichtean Curve',
  description:
    'A high-tension structure that bypasses long expositions, starting with immediate action and building tension through a series of escalating crises.',
  milestoneTemplates: [
    {
      order: 1,
      title: 'Inciting Incident / First Crisis',
      whatItIs:
        'The story starts rapidly with an inciting event that initiates immediate rising action and conflict.',
      whyItMatters:
        'Engages the reader immediately, throwing the protagonist directly into the narrative fire.',
      promptTemplate:
        'What sudden event disrupts {protagonist}’s world and starts the conflict immediately? What immediate threat must they respond to?',
      tier2Question:
        'Does this opening incident skip long setup and plunge the reader straight into active conflict?'
    },
    {
      order: 2,
      title: 'Crises & Complications',
      whatItIs:
        'A series of obstacles or smaller crises where each reaction leads to another, higher-stakes problem.',
      whyItMatters:
        'Gradually builds the tension in a jagged stair-step fashion rather than a flat line.',
      promptTemplate:
        'What is the next major obstacle {protagonist} faces? How does their attempt to solve it lead to an even bigger complication with {antagonist}?',
      tier2Question:
        'Does the resolution of this crisis directly trigger the onset of the next, larger problem?'
    },
    {
      order: 3,
      title: 'The Major Crisis',
      whatItIs:
        'The largest and most intense crisis preceding the climax. The stakes are raised to their absolute limit.',
      whyItMatters:
        'Prepares the story for the climax by pushing the protagonist to the brink of failure.',
      promptTemplate:
        'What massive crisis puts {protagonist} in extreme danger? What must they risk to survive or push through?',
      tier2Question:
        'How does the threat of {antagonist} amplify the stakes of this crisis to a fever pitch?'
    },
    {
      order: 4,
      title: 'The Climax',
      whatItIs:
        'The peak of the story tension where the major conflict of the narrative is finally confronted and resolved.',
      whyItMatters: 'Releases the accumulated tension built up by the preceding crises.',
      promptTemplate:
        'Describe the ultimate climax. How does {protagonist} finally overcome the main challenge? What is the outcome?',
      tier2Question:
        'Did the resolution of this climax feel earned after the sequence of escalating crises?'
    },
    {
      order: 5,
      title: 'Resolution',
      whatItIs:
        'Tying up loose ends and showing the protagonist in their final state of normalcy, reflecting on what they went through.',
      whyItMatters:
        'Provides a sense of release and allows the reader to breathe after a high-tension ride.',
      promptTemplate:
        'How does the tension dissipate? Show {protagonist} settling into their new normal and what they have learned.',
      tier2Question:
        'How does this ending state of normalcy differ from the chaotic crises of the Fichtean Curve?'
    }
  ]
}
