import { Framework } from '../../types'

export const herosJourney: Framework = {
  id: 'heros-journey',
  name: "Hero's Journey",
  description:
    "Joseph Campbell's classic monomyth, adapted for modern writers. Excellent for adventure, fantasy, and character transformation.",
  milestoneTemplates: [
    {
      order: 1,
      title: 'Ordinary World',
      whatItIs:
        'The introduction of the hero’s normal environment, life, and status quo, highlighting their desires, problems, and what is out of balance.',
      whyItMatters:
        'It sets a baseline for the story. We must see the hero in their natural habitat to understand the magnitude of the changes to come.',
      promptTemplate:
        'Describe {protagonist} in their normal world. What is their everyday routine, and what underlying problem or dissatisfaction is brewing beneath the surface?',
      tier2Question: 'What is the primary anchor tying {protagonist} to this ordinary world?'
    },
    {
      order: 2,
      title: 'Call to Adventure',
      whatItIs:
        'An event or message that disrupts the hero’s ordinary life, posing a challenge, threat, or opportunity that requires them to act.',
      whyItMatters: 'It breaks the status quo and establishes the main goal or quest of the story.',
      promptTemplate:
        'What call or challenge arrives to pull {protagonist} away from their normal life? What is the goal or threat presented?',
      tier2Question:
        'Does this call come as a warning about {antagonist}, or is it a personal opportunity?'
    },
    {
      order: 3,
      title: 'Refusal of the Call',
      whatItIs:
        'The hero hesitates, expresses doubt, or attempts to escape the call, highlighting their fears or obligations.',
      whyItMatters:
        'It makes the hero human. Real people don’t jump into danger without hesitation; refusal builds stakes and realism.',
      promptTemplate:
        'Why does {protagonist} hesitate or try to decline the quest? What fears, doubts, or obligations hold them back?',
      tier2Question:
        'What is the worst-case scenario that {protagonist} fears if they accept this journey?'
    },
    {
      order: 4,
      title: 'Meeting the Mentor',
      whatItIs:
        'The hero meets a guide, teacher, or source of wisdom who provides advice, training, or a tool to prepare them for the journey.',
      whyItMatters:
        'It gives the hero the confidence or means to cross the threshold. The mentor provides the wisdom they currently lack.',
      promptTemplate:
        'Who does {protagonist} meet who offers guidance, advice, or a vital item? What is their relationship like, and how does it challenge {protagonist}?',
      tier2Question:
        "Is the mentor's advice immediately clear, or is it a riddle that {protagonist} must decode later?"
    },
    {
      order: 5,
      title: 'Crossing the Threshold',
      whatItIs:
        'The hero commits to the adventure and enters the Special World, leaving their Ordinary World behind. There is no turning back.',
      whyItMatters:
        'It represents the transition from Act 1 to Act 2. The rules of the Special World are different, and the hero must adapt.',
      promptTemplate:
        'What action does {protagonist} take to commit to this journey? Describe their entrance into the unfamiliar Special World. What changes first?',
      tier2Question: 'What physical or symbolic boundary marks the crossing between the two worlds?'
    },
    {
      order: 6,
      title: 'Tests, Allies, Enemies',
      whatItIs:
        'The hero faces a series of trials, meets friends, and makes enemies, learning the rules and dynamics of the Special World.',
      whyItMatters:
        'This is the bulk of Act 2, showing the hero’s adaptation and growth. It tests their skills and builds their team.',
      promptTemplate:
        'What initial trials does {protagonist} face? Who stands by them as an ally, and who opposes them? Show the rules of the new world in action.',
      tier2Question: "How do these early trials reveal {antagonist}'s influence in this new world?"
    },
    {
      order: 7,
      title: 'Approach to the Inmost Cave',
      whatItIs:
        'The hero and their allies prepare to confront the heart of the journey — the most dangerous place or challenge in the Special World.',
      whyItMatters:
        'It builds suspense and anticipation. The team makes plans, faces their fears, and makes final adjustments.',
      promptTemplate:
        "How do {protagonist} and their allies prepare for their greatest trial? Where is this 'inmost cave', and what fears must {protagonist} overcome before entering?",
      tier2Question:
        'What internal conflict threatens to divide {protagonist} and their allies at this critical moment?'
    },
    {
      order: 8,
      title: 'The Ordeal',
      whatItIs:
        'The central crisis where the hero faces their greatest fear or enemy in a life-or-death confrontation.',
      whyItMatters:
        'This is the emotional and physical climax of the second act. The hero must undergo a symbolic death and rebirth to survive.',
      promptTemplate:
        "Describe the confrontation at the heart of the story. What is the supreme obstacle or clash with {antagonist}'s forces? How does {protagonist} face death?",
      tier2Question: "What part of {protagonist}'s old self dies during this ordeal?"
    },
    {
      order: 9,
      title: 'The Reward (Seizing the Sword)',
      whatItIs:
        'The hero survives the ordeal and claims the prize — a treasure, weapon, knowledge, or reconciliation.',
      whyItMatters:
        'It represents the triumph over death. The hero has earned the power or key to solve the primary crisis.',
      promptTemplate:
        'What reward, truth, or weapon does {protagonist} claim after surviving the Ordeal? How does it help them, and what does it cost?',
      tier2Question:
        "Is this reward a physical object or an internal revelation about {protagonist}'s true nature?"
    },
    {
      order: 10,
      title: 'The Road Back',
      whatItIs:
        'The hero must return to the Ordinary World, but they are pursued by the remaining forces of the antagonist or face a final choice.',
      whyItMatters:
        'It transitions the story to Act 3. The quest is not over just because the prize was won; returning home with it presents its own dangers.',
      promptTemplate:
        'How does {protagonist} begin their journey back to the ordinary world? What pursuit or final obstacle stands in their way as they try to return?',
      tier2Question:
        'Does {antagonist} make a final push to retrieve what was stolen, or is the threat internal?'
    },
    {
      order: 11,
      title: 'The Resurrection',
      whatItIs:
        'The final, highest-stakes showdown where the hero faces a final test of death and rebirth, proving they have integrated their changes.',
      whyItMatters:
        'It is the climax of the entire story. The hero must use everything they have learned to defeat the antagonist and save their world.',
      promptTemplate:
        'Describe the final showdown or crisis. How does {protagonist} use their transformation and reward to resolve the conflict with {antagonist} once and for all?',
      tier2Question:
        'How does this victory prove that {protagonist} is no longer the same person who left the Ordinary World?'
    },
    {
      order: 12,
      title: 'Return with the Elixir',
      whatItIs:
        'The hero returns home, but they are changed, bearing the "elixir" (wisdom, peace, or a physical prize) to heal their Ordinary World.',
      whyItMatters:
        'It provides final resolution. It demonstrates the hero’s full transformation and the positive impact of their journey on others.',
      promptTemplate:
        "How does {protagonist} return to their original home or world? What is the 'elixir' they bring, and how does it heal or restore balance to their community?",
      tier2Question:
        'How does the starting environment look different now that {protagonist} has returned?'
    }
  ]
}
