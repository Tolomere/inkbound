export interface RewardTemplate {
  title: string
  content: string
}

export const complicationCards: RewardTemplate[] = [
  {
    title: 'The Confined Space',
    content:
      'A sudden event (a storm, a lockdown, a broken vehicle) traps {protagonist} in a confined space with someone they distrust. They cannot leave until they resolve a minor dispute.'
  },
  {
    title: 'The Unexpected Visitor',
    content:
      'An old friend, a distant relative, or an unexpected messenger arrives at the worst possible moment for {protagonist}, carrying news that complicates their current focus.'
  },
  {
    title: 'A Loss of Tools',
    content:
      'A crucial item {protagonist} relies on (a phone, a weapon, a key, a notebook) is broken, lost, or stolen. They must complete their immediate task without it.'
  },
  {
    title: 'Misplaced Trust',
    content:
      'An ally or minor character makes a mistake, misplaces information, or accidentally leaks a plan, forcing {protagonist} to pivot and do damage control.'
  },
  {
    title: 'The Misunderstanding',
    content:
      'A conversation is overheard or a message is misread. {protagonist} must act on incomplete or wrong information, creating a temporary complication.'
  },
  {
    title: 'A Bitter Cold or Heat',
    content:
      'The environment turns extreme (a heatwave, a freezing night, a thick fog). The weather itself becomes a character, disrupting plans and forcing the characters to seek shelter.'
  }
]
