import { Framework } from '../../types'

export const saveTheCat: Framework = {
  id: 'save-the-cat',
  name: 'Save the Cat',
  description: "Blake Snyder's 15-beat structure. Prescriptive and powerful for genre fiction.",
  milestoneTemplates: [
    {
      order: 1,
      title: 'Opening Image',
      whatItIs:
        'A single image or moment that establishes the tone, mood, and world of your story before the plot begins.',
      whyItMatters:
        'It defines the "before" state — what the world looks and feels like before your protagonist changes it. The closing image will mirror and contrast this one.',
      promptTemplate:
        "What is the first image we see in {protagonist}'s world? What does it reveal about the emotional state of this story before anything has happened?",
      tier2Question:
        'Does this opening image contrast clearly with the final image you imagine for the end of your story?'
    },
    {
      order: 2,
      title: 'Theme Stated',
      whatItIs:
        'Someone — usually not the protagonist — states the theme of the story, often without realising it.',
      whyItMatters:
        "It plants the seed of what the story is really about. {protagonist} doesn't understand it yet. By the end, they will.",
      promptTemplate:
        "What is someone saying to {protagonist} early on that they aren't ready to hear? What truth are they not yet capable of accepting?",
      tier2Question:
        'Is this moment subtle enough that {protagonist} — and the reader — might not register its full significance on a first pass?'
    },
    {
      order: 3,
      title: 'Set-Up',
      whatItIs:
        'An exploration of the protagonist’s status quo, showing their flaws, their desires, and what is missing in their life.',
      whyItMatters:
        'If we do not see the stagnation of the starting world, we will not appreciate the transformation. It also introduces the supporting cast.',
      promptTemplate:
        'Show {protagonist} in their normal routine. What are they struggling with, and who in their life is holding them back or keeping them safe?',
      tier2Question:
        'What is the single biggest character flaw in {protagonist} that this set-up exposes to the audience?'
    },
    {
      order: 4,
      title: 'Catalyst',
      whatItIs:
        'A disruptive event that shatters the status quo and forces the protagonist out of their comfort zone.',
      whyItMatters:
        'The story cannot proceed without this. It is the inciting incident that makes returning to normal impossible.',
      promptTemplate:
        "What unexpected event or message invades {protagonist}'s life, disrupting their normal routine and presenting a problem they cannot ignore?",
      tier2Question:
        "Does this event represent a threat from {antagonist}, or is it an accidental occurrence that triggers {antagonist}'s attention?"
    },
    {
      order: 5,
      title: 'Debate',
      whatItIs:
        'A section where the protagonist processes the catalyst, doubts themselves, and hesitates to take action.',
      whyItMatters:
        'It builds suspense and highlights the stakes. An immediate "yes" makes the protagonist feel superhuman or naive; debate makes them relatable.',
      promptTemplate:
        'How does {protagonist} react to the Catalyst? What fears or doubts hold them back from taking the next step, and how do they try to avoid it?',
      tier2Question:
        'What is the specific risk or cost that makes {protagonist} hesitate to engage in this new quest?'
    },
    {
      order: 6,
      title: 'Break Into Two',
      whatItIs:
        'The moment where the protagonist makes an active decision to leave their old world behind and step into the adventure.',
      whyItMatters:
        'It marks the transition from Act 1 to Act 2. The protagonist must make a choice; they cannot be pushed or dragged into it.',
      promptTemplate:
        'What active step does {protagonist} take to cross into the new world? How does this choice cut off their retreat?',
      tier2Question:
        'Is {protagonist} entering this new phase with a clear plan, or are they acting out of desperation?'
    },
    {
      order: 7,
      title: 'B Story',
      whatItIs:
        'The introduction of a secondary relationship (often romantic, a friendship, or a mentorship) that carries the theme.',
      whyItMatters:
        'The A-story is about the plot; the B-story is about the heart and character growth. It provides relief from the primary plot.',
      promptTemplate:
        'Who does {protagonist} meet in the new world who acts as a guide, mirror, or foil? What makes this relationship unique or tension-filled?',
      tier2Question:
        'How does this secondary character embody the theme that {protagonist} was not ready to hear in the beginning?'
    },
    {
      order: 8,
      title: 'Fun and Games',
      whatItIs:
        'The section where the story delivers the "promise of the premise." It features the unique hook and lighter or more active moments of the genre.',
      whyItMatters:
        'This is why the reader bought the book. Whether it is detective work, training sequences, or romantic dates, it shows the core genre experience.',
      promptTemplate:
        'What adventures or trials does {protagonist} experience in this new world? Show them using their skills, failing, and exploring the rules of this setting.',
      tier2Question:
        'Do these scenes lean heavily into the specific expectations of the {genre} genre?'
    },
    {
      order: 9,
      title: 'Midpoint',
      whatItIs:
        'A major turning point where the stakes are raised. It is either a "false victory" (things look great but are fragile) or a "false defeat" (things look terrible but are salvageable).',
      whyItMatters:
        'It splits the story in half, changing the trajectory. The clock starts ticking, and the antagonist begins to push back harder.',
      promptTemplate:
        'What major shift occurs that changes the nature of the quest? What victory or defeat does {protagonist} experience, and how does it raise the stakes?',
      tier2Question:
        "Does this moment turn {protagonist}'s focus from passive reaction to active assertion, or vice versa?"
    },
    {
      order: 10,
      title: 'Bad Guys Close In',
      whatItIs:
        'The segment where internal and external forces align against the protagonist, making their journey increasingly difficult.',
      whyItMatters:
        'The tension must build. The antagonist grows stronger, allies turn or show doubt, and the protagonist’s flaws begin to resurface.',
      promptTemplate:
        'How does {antagonist} or the general pressure mount against {protagonist}? What new obstacles are introduced, and how do internal conflicts threaten to tear them apart?',
      tier2Question:
        'What pressure point does {antagonist} target that hurts {protagonist} the most?'
    },
    {
      order: 11,
      title: 'All Is Lost',
      whatItIs:
        'The absolute lowest point for the protagonist. They suffer a massive setback, and it seems there is no way forward. Often includes a "whiff of death."',
      whyItMatters:
        'The old way of doing things must die completely. It creates maximum tension before the climax.',
      promptTemplate:
        "What catastrophic event happens that destroys {protagonist}'s hope? What or who is lost, and why does it feel like the quest is over?",
      tier2Question:
        "Does this setback feel like a direct result of {protagonist}'s personal flaws or choices?"
    },
    {
      order: 12,
      title: 'Dark Night of the Soul',
      whatItIs:
        'A period of mourning and reflection where the protagonist processes the "All Is Lost" moment and faces their truth.',
      whyItMatters:
        'This is the emotional catalyst for the climax. The protagonist must learn the lesson of the B-story (the theme) to find the answer.',
      promptTemplate:
        'Show {protagonist} sitting in the ruins of their plans. What realization do they have about themselves or their choices that gives them a new perspective?',
      tier2Question:
        'How does {protagonist} integrate the lesson of the B Story to overcome their hopelessness?'
    },
    {
      order: 13,
      title: 'Break Into Three',
      whatItIs:
        'The moment of inspiration where the protagonist discovers the true path to victory, merging the A and B storylines.',
      whyItMatters:
        'It transitions the story into Act 3. The protagonist now knows how to solve the problem, not by the old ways, but through their transformed self.',
      promptTemplate:
        'What new plan or truth does {protagonist} uncover? How do they decide to confront {antagonist} once and for all?',
      tier2Question:
        'Is this new plan based on self-sacrifice or cooperation, contrasting with their earlier selfish or isolated attempts?'
    },
    {
      order: 14,
      title: 'Finale',
      whatItIs:
        'The climax where the protagonist executes their plan, faces their fears, and defeats the antagonizing force.',
      whyItMatters:
        'It is the ultimate resolution of the plot. The protagonist demonstrates their new character traits, proving they have changed.',
      promptTemplate:
        'Confront {antagonist}. How does the final battle or showdown unfold, and how does {protagonist} use their newly found wisdom to prevail?',
      tier2Question:
        "Does the resolution of this conflict address both the external plot goal and {protagonist}'s internal need?"
    },
    {
      order: 15,
      title: 'Final Image',
      whatItIs:
        'The closing scene or image that mirrors and contrasts the Opening Image, illustrating the transformation of the world and protagonist.',
      whyItMatters:
        'It provides a sense of closure. It proves visually that the journey was worth it and that things will never be the same.',
      promptTemplate:
        "What is the final image we see? How does it demonstrate that {protagonist}'s life, and perhaps their world, has changed for the better?",
      tier2Question:
        'How does this scene directly mirror or answer the questions raised in the Opening Image?'
    }
  ]
}
