import { Framework } from '../../types'

export const mckee: Framework = {
  id: 'mckee',
  name: 'McKee Story',
  description:
    "Robert McKee's classical narrative principles. A deep, character-driven 5-part structure focused on value shifts, crisis, and resolution.",
  milestoneTemplates: [
    {
      order: 1,
      title: 'Inciting Incident',
      whatItIs:
        'An event that radically upsets the balance of forces in the protagonist’s life, launching them into a quest to restore that balance.',
      whyItMatters:
        'It establishes the story’s spine and creates the obligating scene: a choice the protagonist must make to regain control over their life.',
      promptTemplate:
        "What specific event shatters the balance in {protagonist}'s life? What do they stand to lose, and what active goal do they form to restore order?",
      tier2Question:
        "Does this incident move {protagonist}'s life values from positive to negative, or negative to positive?"
    },
    {
      order: 2,
      title: 'Progressive Complications',
      whatItIs:
        'The bulk of the narrative where the protagonist encounters mounting conflict, opposition, and gaps between expectation and reality.',
      whyItMatters:
        'A story cannot move in a straight line. Every action {protagonist} takes must meet an unexpected reaction, revealing new layers of their character.',
      promptTemplate:
        'Show {protagonist} taking action to achieve their goal, only to meet unexpected resistance or complications from {antagonist}. What goes wrong, and how do they adapt?',
      tier2Question:
        'How do these complications force {protagonist} to make increasingly difficult compromises?'
    },
    {
      order: 3,
      title: 'Crisis',
      whatItIs:
        'The ultimate decision point. The protagonist faces a choice between incompatible values (e.g. love vs duty, safety vs freedom) with no easy escape.',
      whyItMatters:
        'This is the scene of maximum pressure. True character is revealed under pressure, and this choice defines who the protagonist really is.',
      promptTemplate:
        'What is the critical choice {protagonist} must make? Frame it as a dilemma where both options have massive costs. What does this choice reveal about their true values?',
      tier2Question:
        'Are the options in this dilemma framed as a choice between two bad things (lesser of two evils) or two good things?'
    },
    {
      order: 4,
      title: 'Climax',
      whatItIs:
        'The execution of the crisis choice. A dramatic event of high tension where the conflict is resolved and the ultimate value shift is locked in.',
      whyItMatters:
        "This is the peak of the story. The conflict must be resolved in a way that feels inevitable yet surprising, deciding {protagonist}'s fate.",
      promptTemplate:
        'Describe the showdown or final action. How does {protagonist} execute their crisis decision, and how does the conflict with {antagonist} finally resolve?',
      tier2Question:
        "Does this climax represent a absolute shift in {protagonist}'s world, or is it a quiet personal transformation?"
    },
    {
      order: 5,
      title: 'Resolution',
      whatItIs:
        'The aftermath of the climax, showing the new balance of the world and the final emotional state of the characters.',
      whyItMatters:
        "It provides closure. We see the consequences of the climax, satisfying the reader's need to know how the characters live after the storm.",
      promptTemplate:
        'How does the world settle after the Climax? Show {protagonist} in their new status quo. What has been gained, what has been lost, and how do they feel?',
      tier2Question:
        'How does this new balance contrast with the starting status quo before the Inciting Incident?'
    }
  ]
}
