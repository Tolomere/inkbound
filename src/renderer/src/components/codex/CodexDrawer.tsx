import React, { useState, useEffect } from 'react'
import { Project } from '../../../../types'
import { useSettingsStore } from '../../../../store/settingsStore'
import { useProjectStore } from '../../../../store/projectStore'
import { useCodexLLM } from '../../hooks/useCodexLLM'

interface CodexDrawerProps {
  project: Project
  isOpen: boolean
  onClose: () => void
}

export default function CodexDrawer({
  project,
  isOpen,
  onClose
}: CodexDrawerProps): React.JSX.Element {
  const { settings } = useSettingsStore()
  const { toggleRewardUsed } = useProjectStore()
  const { generateAnswer, isGenerating, error } = useCodexLLM()
  const [query, setQuery] = useState('')
  const [lastQuery, setLastQuery] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [showRewardsHelp, setShowRewardsHelp] = useState(false)

  // Reset Codex state when the drawer opens or project changes
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => {
        setQuery('')
        setLastQuery('')
        setAnswer(null)
      }, 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [isOpen, project.id])

  const handleQuery = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!query.trim() || isGenerating) return

    setLastQuery(query)
    setAnswer(null)
    const currentQuery = query
    setQuery('')

    try {
      const res = await generateAnswer(project, currentQuery)
      setAnswer(res)
    } catch {
      setQuery(currentQuery) // Restore query on error
    }
  }

  const isLLMEnabled = !!settings.llmProvider

  if (!isOpen) return <></>

  const { storyState } = project

  // Find all completed milestones that have rewards or answers
  const completedMilestones = project.milestones.filter((m) => m.status === 'complete')
  const unlockedRewards = project.milestones
    .filter((m) => m.rewardUnlocked)
    .map((m) => m.rewardUnlocked!)

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Overlay Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/30 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="absolute inset-y-0 right-0 max-w-md w-full bg-white border-l border-stone-200 shadow-2xl flex flex-col h-full transform transition duration-300 translate-x-0">
        {/* Drawer Header */}
        <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
          <div>
            <h2 className="text-2xl font-serif font-extrabold text-brand-text-primary">
              Story Codex
            </h2>
            <p className="text-brand-text-secondary text-xs">
              Your story&apos;s growing details, tracked beat-by-beat
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-stone-200 rounded text-stone-500 hover:text-stone-700 transition cursor-pointer"
            aria-label="Close Codex"
          >
            ×
          </button>
        </div>

        {/* Drawer Body Scroll */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Section 0: Query Interface (if LLM enabled) */}
          {isLLMEnabled && (
            <div className="bg-stone-50 border border-stone-200 rounded-lg p-4 shadow-sm">
              <h3 className="text-sm font-serif font-bold text-brand-text-primary mb-2">
                Ask the Codex
              </h3>

              {/* Chat display */}
              {(lastQuery || isGenerating || answer) && (
                <div className="mb-4 space-y-3">
                  {lastQuery && (
                    <div className="bg-stone-200 text-stone-800 text-xs px-3 py-2 rounded-lg self-end ml-6 border border-stone-300">
                      <strong>You:</strong> {lastQuery}
                    </div>
                  )}
                  {error && (
                    <div className="bg-red-50 text-red-700 border border-red-200 text-xs px-3 py-2 rounded-lg mr-6">
                      <strong>Error:</strong> {error}
                    </div>
                  )}
                  {isGenerating && (
                    <div className="bg-white text-stone-600 border border-stone-200 text-xs px-3 py-2 rounded-lg mr-6 flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border-2 border-stone-300 border-t-stone-600 animate-spin" />
                      Consulting Story State...
                    </div>
                  )}
                  {answer && (
                    <div className="bg-white text-brand-text-primary border border-stone-200 text-xs px-3 py-2 rounded-lg mr-6 whitespace-pre-wrap leading-relaxed shadow-sm">
                      {answer}
                    </div>
                  )}
                </div>
              )}

              {/* Input Form */}
              <form onSubmit={handleQuery} className="flex gap-2 relative">
                <input
                  type="text"
                  placeholder="Ask a question about your story..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={isGenerating}
                  className="flex-1 bg-white border border-stone-300 rounded-lg pl-3 pr-10 py-2 text-xs focus:outline-none focus:border-brand-primary disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!query.trim() || isGenerating}
                  className="absolute right-1 top-1 bottom-1 px-2.5 bg-brand-primary hover:bg-blue-700 text-white rounded text-[10px] font-bold uppercase disabled:opacity-50 transition"
                >
                  Ask
                </button>
              </form>
            </div>
          )}

          {/* Section 1: Protagonist Arc */}
          <div className="space-y-4">
            <h3 className="text-base font-serif font-bold text-brand-text-primary border-b border-stone-100 pb-1 flex items-center gap-2">
              👤 Protagonist Arc: {project.protagonist.name}
            </h3>

            {/* Tendency Badge */}
            <div className="flex items-center justify-between text-xs bg-stone-50 p-3 rounded-lg border border-stone-100 font-semibold">
              <span className="text-brand-text-secondary">Overall Agency:</span>
              <span
                className={`uppercase px-2.5 py-0.5 border rounded-full text-[10px] ${
                  storyState.protagonistTendency === 'active'
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : storyState.protagonistTendency === 'reactive'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-stone-50 text-stone-600 border-stone-200'
                }`}
              >
                {storyState.protagonistTendency} ({storyState.activeChoiceCount} A /{' '}
                {storyState.reactiveChoiceCount} R)
              </span>
            </div>

            {/* Gains */}
            <div>
              <span className="text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider block mb-1.5">
                Character Gains
              </span>
              {storyState.gainsList.length > 0 ? (
                <ul className="space-y-1 text-xs text-brand-text-primary pl-4 list-disc">
                  {storyState.gainsList.map((g, idx) => (
                    <li key={idx}>{g}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-stone-400 italic">No gains logged yet.</p>
              )}
            </div>

            {/* Losses */}
            <div>
              <span className="text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider block mb-1.5">
                Character Losses
              </span>
              {storyState.lossList.length > 0 ? (
                <ul className="space-y-1 text-xs text-brand-text-primary pl-4 list-disc">
                  {storyState.lossList.map((l, idx) => (
                    <li key={idx}>{l}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-stone-400 italic">No losses logged yet.</p>
              )}
            </div>

            {/* Decisions */}
            <div>
              <span className="text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider block mb-1.5">
                Key Decisions Made
              </span>
              {storyState.decisionsList.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-brand-text-primary pl-4 list-disc">
                  {storyState.decisionsList.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-stone-400 italic">No decisions logged yet.</p>
              )}
            </div>
          </div>

          {/* Section 2: Antagonist Evolution */}
          <div className="space-y-3">
            <h3 className="text-base font-serif font-bold text-brand-text-primary border-b border-stone-100 pb-1">
              ⚡ Antagonist: {project.antagonizingForce}
            </h3>
            {storyState.antagonistEvolution.length > 0 ? (
              <ul className="space-y-2 text-xs text-brand-text-primary pl-4 list-disc">
                {storyState.antagonistEvolution.map((ae, idx) => (
                  <li key={idx}>{ae}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] text-stone-400 italic">
                No antagonist interaction notes logged yet.
              </p>
            )}
          </div>

          {/* Section 3: Thematic Threads */}
          <div className="space-y-3">
            <h3 className="text-base font-serif font-bold text-brand-text-primary border-b border-stone-100 pb-1">
              🎯 Thematic Threads
            </h3>
            {storyState.thematicThreads.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {storyState.thematicThreads.map((t, idx) => (
                  <span
                    key={idx}
                    className="bg-blue-50 text-brand-primary text-xs font-semibold px-2.5 py-1 rounded-md border border-blue-100"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-stone-400 italic">No recurring themes detected yet.</p>
            )}
          </div>

          {/* Section 4: Completed Milestones */}
          <div className="space-y-3">
            <h3 className="text-base font-serif font-bold text-brand-text-primary border-b border-stone-100 pb-1">
              📋 Completed Milestone Log
            </h3>
            {completedMilestones.length > 0 ? (
              <div className="space-y-3">
                {completedMilestones.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 bg-stone-50 border border-stone-150 rounded-lg text-xs"
                  >
                    <div className="flex justify-between items-baseline mb-1">
                      <strong className="font-serif text-brand-text-primary font-bold text-sm">
                        {m.title}
                      </strong>
                      <span className="text-[10px] text-stone-400">
                        {m.completedAt ? new Date(m.completedAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                    {m.checkInAnswers && m.checkInAnswers.answers.length > 0 && (
                      <p className="text-brand-text-secondary italic line-clamp-2 mt-1">
                        &ldquo;{m.checkInAnswers.answers[0].answer}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-stone-400 italic">No milestones completed yet.</p>
            )}
          </div>

          {/* Section 5: Unlocked Rewards */}
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-stone-100 pb-1">
              <h3 className="text-base font-serif font-bold text-brand-text-primary">
                🎁 Unlocked Rewards
              </h3>
              <button
                type="button"
                onClick={() => setShowRewardsHelp(!showRewardsHelp)}
                className="text-[10px] text-brand-primary font-semibold hover:underline cursor-pointer"
              >
                {showRewardsHelp ? 'Hide Guide' : 'What are these?'}
              </button>
            </div>

            {showRewardsHelp && (
              <div className="bg-amber-50/20 border border-amber-250/50 rounded-lg p-3.5 text-[11px] text-stone-750 space-y-2.5 leading-relaxed font-sans text-left">
                <div>
                  <strong className="text-brand-reward uppercase text-[9px] tracking-wider block mb-0.5">
                    🃏 Complication Cards
                  </strong>
                  Narrative curveballs or obstacles (like a sudden betrayal, a lost item, or a
                  ticking clock) to inject into your next drafting session, ensuring your story
                  maintains high stakes.
                </div>
                <div>
                  <strong className="text-brand-reward uppercase text-[9px] tracking-wider block mb-0.5">
                    👤 Character Prompts
                  </strong>
                  Psychological or relational ideas (like revealing a character secret, testing a
                  bond, or introducing a rival) to explore character depth and relationships.
                </div>
                <div>
                  <strong className="text-brand-reward uppercase text-[9px] tracking-wider block mb-0.5">
                    🌍 World Details
                  </strong>
                  Sensory, historical, or environmental prompts (like a regional custom, local
                  folklore, or weather anomaly) to ground your scene in its setting.
                </div>
              </div>
            )}

            {unlockedRewards.length > 0 ? (
              <div className="space-y-3">
                {unlockedRewards.map((r) => {
                  const isUsed = !!r.used
                  return (
                    <div
                      key={r.id}
                      className={`p-3 border rounded-lg text-xs transition duration-150 relative ${
                        isUsed
                          ? 'bg-stone-50 border-stone-200 opacity-60'
                          : 'bg-amber-50/40 border-amber-100'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1 gap-2">
                        <span
                          className={`font-bold font-serif ${
                            isUsed ? 'text-stone-500 line-through' : 'text-brand-reward'
                          }`}
                        >
                          {r.title}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[9px] bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded-full uppercase">
                            {r.type.replace('-', ' ')}
                          </span>
                          <button
                            type="button"
                            onClick={(): Promise<void> => toggleRewardUsed(project.id, r.id)}
                            className={`p-1 px-1.5 rounded border text-[10px] cursor-pointer font-bold select-none transition ${
                              isUsed
                                ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100/50'
                                : 'bg-white border-stone-300 text-stone-600 hover:bg-stone-50'
                            }`}
                            title={isUsed ? 'Mark as Unused' : 'Mark as Used'}
                          >
                            {isUsed ? '✓ Used' : 'Mark Used'}
                          </button>
                        </div>
                      </div>
                      <p
                        className={`text-brand-text-secondary leading-relaxed mt-1 ${isUsed ? 'line-through text-stone-400' : ''}`}
                      >
                        {r.content}
                      </p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-[11px] text-stone-400 italic">No rewards unlocked yet.</p>
            )}
          </div>

          {/* Section 6: Structure Notes & Shifts */}
          {storyState.structureShifts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-serif font-bold text-brand-text-primary border-b border-stone-100 pb-1">
                ⚙️ Structural Modifications
              </h3>
              <ul className="space-y-1.5 text-xs text-brand-text-secondary pl-4 list-disc">
                {storyState.structureShifts.map((s, idx) => (
                  <li key={idx}>
                    {s.description}{' '}
                    <span className="text-[10px] text-stone-400 font-mono">
                      ({new Date(s.occurredAt).toLocaleDateString()})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Section 7: Warm-up thoughts */}
          {storyState.warmUpNotes.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-serif font-bold text-brand-text-primary border-b border-stone-100 pb-1">
                🌅 Warm-Up Notes
              </h3>
              <ul className="space-y-2 text-xs text-brand-text-secondary italic">
                {storyState.warmUpNotes.map((n, idx) => (
                  <li
                    key={idx}
                    className="bg-stone-50 p-2.5 border-l-2 border-brand-primary rounded-r"
                  >
                    &ldquo;{n}&rdquo;
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
