import { CheckInAnswers, StoryState } from '../types'

const COMMON_STOP_WORDS = new Set([
  'the',
  'and',
  'a',
  'an',
  'of',
  'to',
  'in',
  'is',
  'that',
  'it',
  'for',
  'on',
  'with',
  'as',
  'at',
  'by',
  'an',
  'this',
  'about',
  'but',
  'from',
  'or',
  'so',
  'if',
  'up',
  'out',
  'into',
  'over',
  'down',
  'then',
  'once',
  'here',
  'there',
  'when',
  'why',
  'how',
  'all',
  'any',
  'both',
  'each',
  'few',
  'more',
  'most',
  'other',
  'some',
  'such',
  'no',
  'nor',
  'not',
  'only',
  'own',
  'same',
  'so',
  'than',
  'too',
  'very',
  's',
  't',
  'can',
  'will',
  'just',
  'should',
  'would',
  'now',
  'i',
  'me',
  'my',
  'myself',
  'we',
  'our',
  'ours',
  'ourselves',
  'you',
  'your',
  'yours',
  'yourself',
  'yourselves',
  'he',
  'him',
  'his',
  'himself',
  'she',
  'her',
  'hers',
  'herself',
  'its',
  'itself',
  'they',
  'them',
  'their',
  'theirs',
  'themselves',
  'what',
  'which',
  'who',
  'whom',
  'whose',
  'are',
  'was',
  'were',
  'be',
  'been',
  'being',
  'have',
  'has',
  'had',
  'having',
  'do',
  'does',
  'did',
  'doing'
])

/**
 * Analyzes check-in answers to extract protagonist decisions, gains, losses, antagonist notes,
 * and updates agency counts (active/reactive) and thematic keywords.
 */
export function analyzeAnswersAndComputeUpdates(
  checkInAnswers: CheckInAnswers,
  currentState: StoryState,
  protagonistName: string,
  antagonistName: string
): Partial<StoryState> {
  const protagonistLower = protagonistName.toLowerCase()
  const antagonistLower = antagonistName.toLowerCase()

  let activeCount = currentState.activeChoiceCount
  let reactiveCount = currentState.reactiveChoiceCount

  const gainsList = [...currentState.gainsList]
  const lossList = [...currentState.lossList]
  const decisionsList = [...currentState.decisionsList]
  const antagonistEvolution = [...currentState.antagonistEvolution]
  const thematicThreads = [...currentState.thematicThreads]

  // Tokenize text into words for theme analysis
  const newThematicWords: string[] = []

  // Keywords definitions
  const activeKeywords = [
    'choose',
    'choice',
    'decide',
    'decision',
    'action',
    'act',
    'fight',
    'confront',
    'chase',
    'pursue',
    'attack',
    'plan',
    'force',
    'demand',
    'initiate',
    'strike'
  ]
  const reactiveKeywords = [
    'react',
    'reaction',
    'wait',
    'hide',
    'flee',
    'run away',
    'escape',
    'trap',
    'trapped',
    'forced',
    'defend',
    'survive',
    'suffer',
    'cope',
    'respond',
    'obey'
  ]

  checkInAnswers.answers.forEach((ans) => {
    const text = ans.answer.toLowerCase()

    // 1. Detect agency (Active vs. Reactive)
    let isCurrentlyActive = false
    let isCurrentlyReactive = false

    activeKeywords.forEach((k) => {
      if (text.includes(k)) isCurrentlyActive = true
    })
    reactiveKeywords.forEach((k) => {
      if (text.includes(k)) isCurrentlyReactive = true
    })

    if (isCurrentlyActive && !isCurrentlyReactive) {
      activeCount++
    } else if (isCurrentlyReactive && !isCurrentlyActive) {
      reactiveCount++
    } else if (isCurrentlyActive && isCurrentlyReactive) {
      // Mixed
      activeCount++
      reactiveCount++
    }

    // 2. Extract Gains (look for patterns like "gained", "found", "met", "acquired", "learned")
    if (
      text.includes('gain') ||
      text.includes('found') ||
      text.includes('met ') ||
      text.includes('learn') ||
      text.includes('got ') ||
      text.includes('discovers') ||
      text.includes('acquired')
    ) {
      // Extract a summary sentence or the whole answer if short
      const sentences = ans.answer.split(/[.!?]/).filter((s) => s.trim().length > 0)
      const gainSentence = sentences.find(
        (s) =>
          s.toLowerCase().includes('gain') ||
          s.toLowerCase().includes('found') ||
          s.toLowerCase().includes('met ') ||
          s.toLowerCase().includes('learn') ||
          s.toLowerCase().includes('got ') ||
          s.toLowerCase().includes('discover') ||
          s.toLowerCase().includes('acquir')
      )
      if (gainSentence) {
        gainsList.push(gainSentence.trim())
      }
    }

    // 3. Extract Losses (look for "lost", "died", "failed", "broke", "sacrifice", "defeat")
    if (
      text.includes('lost') ||
      text.includes('die') ||
      text.includes('fail') ||
      text.includes('broke') ||
      text.includes('sacrific') ||
      text.includes('defeat') ||
      text.includes('destroy')
    ) {
      const sentences = ans.answer.split(/[.!?]/).filter((s) => s.trim().length > 0)
      const lossSentence = sentences.find(
        (s) =>
          s.toLowerCase().includes('lost') ||
          s.toLowerCase().includes('die') ||
          s.toLowerCase().includes('fail') ||
          s.toLowerCase().includes('broke') ||
          s.toLowerCase().includes('sacrific') ||
          s.toLowerCase().includes('defeat') ||
          s.toLowerCase().includes('destroy')
      )
      if (lossSentence) {
        lossList.push(lossSentence.trim())
      }
    }

    // 4. Extract Decisions
    if (
      text.includes('decide') ||
      text.includes('choose') ||
      text.includes('choice') ||
      text.includes('opted') ||
      text.includes('resolved')
    ) {
      const sentences = ans.answer.split(/[.!?]/).filter((s) => s.trim().length > 0)
      const decisionSentence = sentences.find(
        (s) =>
          s.toLowerCase().includes('decid') ||
          s.toLowerCase().includes('choos') ||
          s.toLowerCase().includes('choic') ||
          s.toLowerCase().includes('opt') ||
          s.toLowerCase().includes('resolv')
      )
      if (decisionSentence) {
        decisionsList.push(decisionSentence.trim())
      }
    }

    // 5. Extract Antagonist Evolution (look for antagonist name or terms like "villain", "nemesis", "enemy")
    if (
      text.includes('enemy') ||
      text.includes('villain') ||
      text.includes('nemesis') ||
      (antagonistLower && text.includes(antagonistLower))
    ) {
      const sentences = ans.answer.split(/[.!?]/).filter((s) => s.trim().length > 0)
      const antSentence = sentences.find(
        (s) =>
          s.toLowerCase().includes('enemy') ||
          s.toLowerCase().includes('villain') ||
          s.toLowerCase().includes('nemesis') ||
          (antagonistLower && s.toLowerCase().includes(antagonistLower))
      )
      if (antSentence) {
        antagonistEvolution.push(antSentence.trim())
      }
    }

    // 6. Theme word extraction
    const words = text.match(/\b[a-z]{4,}\b/g) || []
    words.forEach((w) => {
      if (!COMMON_STOP_WORDS.has(w) && w !== protagonistLower && w !== antagonistLower) {
        newThematicWords.push(w)
      }
    })
  })

  // Calculate thematic threads: find words that have occurred in this check-in
  // and append them if they appear frequently or represent a clean topic.
  // In V1, we can add unique thematic words that have occurred in this check-in
  // to thematicThreads. If a word is already in the list, it means it's a recurring theme!
  // To keep it clean, let's count word frequencies from this check-in, pick the top 2,
  // and append them to thematicThreads.
  const wordCounts: Record<string, number> = {}
  newThematicWords.forEach((w) => {
    wordCounts[w] = (wordCounts[w] || 0) + 1
  })

  const sortedWords = Object.keys(wordCounts).sort((a, b) => wordCounts[b] - wordCounts[a])
  const topWords = sortedWords.slice(0, 2) // Take top 2 words

  topWords.forEach((w) => {
    if (!thematicThreads.includes(w)) {
      thematicThreads.push(w)
    }
  })

  // 7. Recompute overall tendency
  let tendency: 'active' | 'reactive' | 'mixed' | 'unknown' = 'unknown'
  if (activeCount > 0 || reactiveCount > 0) {
    const diff = activeCount - reactiveCount
    const ratio = activeCount / (reactiveCount || 1)
    if (Math.abs(diff) <= 1 || (ratio >= 0.8 && ratio <= 1.2)) {
      tendency = 'mixed'
    } else if (activeCount > reactiveCount) {
      tendency = 'active'
    } else {
      tendency = 'reactive'
    }
  }

  return {
    protagonistTendency: tendency,
    activeChoiceCount: activeCount,
    reactiveChoiceCount: reactiveCount,
    gainsList: Array.from(new Set(gainsList)),
    lossList: Array.from(new Set(lossList)),
    decisionsList: Array.from(new Set(decisionsList)),
    antagonistEvolution: Array.from(new Set(antagonistEvolution)),
    thematicThreads: Array.from(new Set(thematicThreads)),
    lastUpdatedAt: new Date().toISOString()
  }
}
