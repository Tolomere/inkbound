import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useProjectStore } from '../../../store/projectStore'
import { useSettingsStore } from '../../../store/settingsStore'
import { useUIStore } from '../../../store/uiStore'
import { useLLM } from '../hooks/useLLM'
import { Milestone, Question, CheckInAnswers, Reward } from '../../../types'
import { assembleCheckInQuestions } from '../../../utils/questions'
import { frameworks } from '../../../data/frameworks'

// Import subcomponents
import CheckInModal from '../components/checkin/CheckInModal'
import RewardModal from '../components/reward/RewardModal'
import CodexDrawer from '../components/codex/CodexDrawer'
import CelebrationScene from '../components/celebration/CelebrationScene'

export default function ActiveQuestPage(): React.JSX.Element {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const {
    projects,
    setActiveProject,
    completeMilestone,
    addMilestone,
    renameMilestone,
    reorderMilestones,
    updateProject,
    saveClosingPrompt
  } = useProjectStore()

  const { settings } = useSettingsStore()

  const {
    checkInOpen,
    codexOpen,
    rewardOpen,
    celebrationOpen,
    reEntryOpen,
    activeReward,
    openCheckIn,
    closeCheckIn,
    openCodex,
    closeCodex,
    showReward,
    dismissReward,
    triggerCelebration,
    dismissCelebration,
    triggerReEntry,
    dismissReEntry
  } = useUIStore()

  // Find active project
  const project = projects.find((p) => p.id === id)

  // Local state
  const [userSelectedMilestoneId, setUserSelectedMilestoneId] = useState<string | null>(null)
  const [warmUpText, setWarmUpText] = useState('')
  const [isEditOutlineMode, setIsEditOutlineMode] = useState(false)
  const [newBeatTitle, setNewBeatTitle] = useState('')

  // Fog of War reveal animation states
  const [fowReveal, setFowReveal] = useState(false)
  const [revealMilestone, setRevealMilestone] = useState<Milestone | null>(null)
  const [revealStep, setRevealStep] = useState(0)

  // Keep track of timeouts to clear them on unmount
  const fowTimeoutIdsRef = useRef<ReturnType<typeof setTimeout>[]>([])

  // AI Reward generation state
  const { generateReward } = useLLM()
  const [isGeneratingReward, setIsGeneratingReward] = useState(false)

  // Cleanup timeouts on unmount to prevent state updates on unmounted component
  useEffect(() => {
    return (): void => {
      fowTimeoutIdsRef.current.forEach(clearTimeout)
    }
  }, [])

  // Set active project and check re-entry on load
  useEffect(() => {
    if (project) {
      setActiveProject(project.id)

      // Determine if project is dormant
      const thresholdHours = settings.reEntryThresholdHours
      if (thresholdHours !== null) {
        const lastActive = new Date(project.lastActiveAt).getTime()
        const diffMs = Date.now() - lastActive
        const isProjectDormant = diffMs > thresholdHours * 3600000

        if (isProjectDormant && project.status === 'active') {
          triggerReEntry()
        }
      }
    }

    return (): void => {
      setActiveProject(null)
      dismissReEntry()
    }
  }, [
    id,
    project,
    setActiveProject,
    dismissReEntry,
    triggerReEntry,
    settings.reEntryThresholdHours
  ])

  // Reset user selection when project changes
  const [prevId, setPrevId] = useState(id)
  if (id !== prevId) {
    setPrevId(id)
    setUserSelectedMilestoneId(null)
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center select-none">
        <div className="text-center">
          <h2 className="text-xl font-serif text-stone-500">Story not found.</h2>
          <button
            onClick={() => navigate('/')}
            className="text-brand-primary underline text-sm mt-2 cursor-pointer"
          >
            Return to Quest Board
          </button>
        </div>
      </div>
    )
  }

  // Active milestone reference (currently writing beat)
  const currentActiveMilestone = project.milestones.find((m) => m.status === 'active')

  // Currently inspected milestone (user clicked sidebar in Full Map)
  const selectedMilestoneId =
    userSelectedMilestoneId ||
    currentActiveMilestone?.id ||
    project.milestones[project.milestones.length - 1]?.id ||
    null

  const selectedMilestone =
    project.milestones.find((m) => m.id === selectedMilestoneId) ||
    currentActiveMilestone ||
    project.milestones[project.milestones.length - 1]

  const handleWarmUpSubmit = async (): Promise<void> => {
    const updatedWarmUp = [...project.storyState.warmUpNotes]
    if (warmUpText.trim()) {
      updatedWarmUp.push(warmUpText.trim())
    }

    // Save re-entry and touch activity
    await updateProject(project.id, {
      storyState: {
        ...project.storyState,
        warmUpNotes: updatedWarmUp
      }
    })

    setWarmUpText('')
    dismissReEntry()
  }

  const handleCheckInSubmit = async (answers: CheckInAnswers): Promise<void> => {
    closeCheckIn()

    try {
      const activeMsId = currentActiveMilestone?.id
      if (!activeMsId) return

      let aiReward: Omit<Reward, 'id' | 'milestoneId' | 'unlockedAt'> | undefined = undefined

      const provider = settings.llmProvider
      const hasKey =
        !provider ||
        provider === 'ollama' ||
        provider === 'lm-studio' ||
        (provider === 'anthropic' && settings.anthropicApiKey?.trim()) ||
        (provider === 'gemini' && settings.geminiApiKey?.trim()) ||
        (provider === 'openai' && settings.openaiApiKey?.trim()) ||
        (provider === 'openrouter' && settings.openrouterApiKey?.trim())

      if (provider && hasKey) {
        setIsGeneratingReward(true)
        try {
          aiReward = await generateReward(project, answers)
        } catch (err) {
          console.error('AI Reward generation failed, using static fallback', err)
        }
        setIsGeneratingReward(false)
      }

      // Complete milestone and trigger reward modal
      const reward = await completeMilestone(project.id, activeMsId, answers, aiReward)

      // Keep track of the next unlocked milestone for FOW reveal animation
      const freshProject = useProjectStore.getState().projects.find((p) => p.id === project.id)
      const nextActive = freshProject?.milestones.find((m) => m.status === 'active')

      showReward(reward)

      // Save next active candidate
      if (nextActive && nextActive.id !== activeMsId) {
        setRevealMilestone(nextActive)
      } else {
        setRevealMilestone(null)
      }
    } catch (err: unknown) {
      const error = err as Error
      alert('Failed to complete milestone: ' + error.message)
    }
  }

  const handleRewardDismiss = (): void => {
    dismissReward()

    // Check if project is fully completed
    const freshProject = useProjectStore.getState().projects.find((p) => p.id === project.id)
    const allCompleted = freshProject?.milestones.every((m) => m.status === 'complete')

    if (allCompleted) {
      triggerCelebration()
    } else if (project.mapMode === 'fog-of-war' && revealMilestone) {
      // Trigger FOW reveal sequence
      triggerFowRevealSequence()
    } else {
      // Update selected milestone to new active
      const nextActive = freshProject?.milestones.find((m) => m.status === 'active')
      if (nextActive) {
        setUserSelectedMilestoneId(nextActive.id)
      }
    }
  }

  const triggerFowRevealSequence = (): void => {
    setFowReveal(true)
    setRevealStep(1)

    // Clear any existing timeouts first
    fowTimeoutIdsRef.current.forEach(clearTimeout)
    fowTimeoutIdsRef.current = []

    // Fade-in layers step-by-step
    const t1 = setTimeout(() => setRevealStep(2), 800) // Title emerges
    const t2 = setTimeout(() => setRevealStep(3), 1800) // Coaching layers fade in
    const t3 = setTimeout(() => {
      setFowReveal(false)
      setRevealMilestone(null)
      if (revealMilestone) {
        setUserSelectedMilestoneId(revealMilestone.id)
      }
    }, 4500) // Finish fow overlay

    fowTimeoutIdsRef.current.push(t1, t2, t3)
  }

  // Add custom beat
  const handleAddCustomBeat = async (): Promise<void> => {
    if (!newBeatTitle.trim()) return
    const nextOrder = project.milestones.length + 1
    await addMilestone(project.id, newBeatTitle.trim(), nextOrder)
    setNewBeatTitle('')
  }

  const handleMoveMilestoneUp = async (idx: number): Promise<void> => {
    if (idx === 0) return
    const reorderedIds = project.milestones.map((m) => m.id)
    const temp = reorderedIds[idx]
    reorderedIds[idx] = reorderedIds[idx - 1]
    reorderedIds[idx - 1] = temp
    await reorderMilestones(project.id, reorderedIds)
  }

  const handleMoveMilestoneDown = async (idx: number): Promise<void> => {
    if (idx === project.milestones.length - 1) return
    const reorderedIds = project.milestones.map((m) => m.id)
    const temp = reorderedIds[idx]
    reorderedIds[idx] = reorderedIds[idx + 1]
    reorderedIds[idx + 1] = temp
    await reorderMilestones(project.id, reorderedIds)
  }

  const handleRenameMilestoneInline = async (mId: string, name: string): Promise<void> => {
    await renameMilestone(project.id, mId, name)
  }

  // Question assembler helper
  const checkInQuestions: Question[] = currentActiveMilestone
    ? assembleCheckInQuestions(project, currentActiveMilestone, project.storyState)
    : []

  return (
    <div className="min-h-screen bg-stone-50 select-none flex flex-col relative h-screen">
      {/* 1. Header Navbar */}
      <header className="h-16 border-b border-stone-200 bg-white px-6 flex justify-between items-center shrink-0 z-25">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="p-1.5 hover:bg-stone-50 rounded-lg text-stone-500 hover:text-stone-700 transition"
            title="Return to Quest Board"
          >
            🏰
          </Link>
          <span className="text-stone-300">/</span>
          <h1 className="font-serif font-extrabold text-lg text-brand-text-primary truncate max-w-sm">
            {project.title}
          </h1>
          <span className="text-[10px] bg-stone-100 text-stone-500 font-semibold px-2 py-0.5 rounded-full uppercase">
            {project.genre}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Codex Drawer Toggle */}
          <button
            onClick={openCodex}
            className="flex items-center gap-1 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition"
          >
            📖 Codex
          </button>

          {/* Edit Project settings */}
          <Link
            to={`/project/${project.id}/edit`}
            className="p-2 hover:bg-stone-50 rounded-lg text-stone-500 hover:text-stone-700 transition"
            title="Edit Story Foundations"
          >
            ⚙️
          </Link>
        </div>
      </header>

      {/* 2. Main Page Layout (Sidebar + Panel) */}
      <div className="flex flex-1 min-h-0 relative">
        {/* SIDEBAR: Full Map mode only */}
        {project.mapMode === 'full-map' && (
          <aside className="w-80 border-r border-stone-200 bg-white flex flex-col h-full shrink-0">
            {/* Sidebar header */}
            <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50/50 shrink-0">
              <span className="text-xs font-bold text-brand-text-secondary uppercase tracking-wider">
                Quest Outline
              </span>
              <button
                onClick={() => setIsEditOutlineMode(!isEditOutlineMode)}
                className="text-[10px] font-bold text-brand-primary hover:underline cursor-pointer"
              >
                {isEditOutlineMode ? 'Done' : 'Edit Outline'}
              </button>
            </div>

            {/* Outlines scroll list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {project.milestones.map((m, idx) => {
                const isActive = m.id === selectedMilestoneId
                const isCurrentWriting = m.status === 'active'
                const isComplete = m.status === 'complete'

                // Fetch framework default subtitle if modified or renamed
                let subtitle: string | null = null
                if (!m.isCustom && project.framework !== 'custom') {
                  const fw = frameworks[project.framework]
                  const originalOrder = m.originalTemplateOrder || m.order
                  const temp = fw?.milestoneTemplates.find((t) => t.order === originalOrder)
                  if (temp && temp.title !== m.title) {
                    subtitle = temp.title
                  }
                }

                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      if (!isEditOutlineMode) setUserSelectedMilestoneId(m.id)
                    }}
                    className={`p-3 rounded-lg border text-left transition select-none flex flex-col gap-1 ${
                      isEditOutlineMode
                        ? 'border-stone-200 bg-white cursor-default'
                        : isActive
                          ? 'border-brand-primary bg-blue-50/10'
                          : isCurrentWriting
                            ? 'border-dashed border-stone-300 bg-stone-50/55'
                            : 'border-stone-100 hover:border-stone-200 bg-white cursor-pointer'
                    }`}
                  >
                    {isEditOutlineMode ? (
                      // EDIT MODE INPUTS
                      <div className="space-y-2 w-full">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-stone-400 font-mono w-4">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={m.title}
                            onChange={(e): Promise<void> =>
                              handleRenameMilestoneInline(m.id, e.target.value)
                            }
                            className="flex-1 text-xs border border-stone-200 rounded px-1.5 py-0.5 focus:outline-none"
                          />
                        </div>
                        <div className="flex justify-end gap-1.5 text-[9px] font-semibold text-stone-500">
                          <button
                            onClick={(): Promise<void> => handleMoveMilestoneUp(idx)}
                            disabled={idx === 0}
                            className="hover:underline disabled:opacity-30 cursor-pointer"
                          >
                            Move Up
                          </button>
                          <button
                            onClick={(): Promise<void> => handleMoveMilestoneDown(idx)}
                            disabled={idx === project.milestones.length - 1}
                            className="hover:underline disabled:opacity-30 cursor-pointer"
                          >
                            Move Down
                          </button>
                        </div>
                      </div>
                    ) : (
                      // NORMAL MODE
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-bold text-stone-400 font-mono">
                              {idx + 1}.
                            </span>
                            <h4
                              className={`text-xs font-serif font-bold truncate ${
                                isComplete
                                  ? 'text-stone-400 line-through'
                                  : 'text-brand-text-primary'
                              }`}
                            >
                              {m.title}
                            </h4>
                          </div>
                          {subtitle && (
                            <span className="text-[9px] text-stone-400 block pl-4">
                              Orig: {subtitle}
                            </span>
                          )}
                        </div>

                        {/* Status Checkmark */}
                        <div className="shrink-0 pt-0.5">
                          {isComplete ? (
                            <span className="text-green-600 font-bold text-xs">✓</span>
                          ) : isCurrentWriting ? (
                            <span className="w-2 h-2 rounded-full bg-brand-primary inline-block animate-ping" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-200 inline-block" />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Edit outline adds milestones */}
              {isEditOutlineMode && (
                <div className="border-t border-stone-100 pt-3 flex gap-2">
                  <input
                    type="text"
                    placeholder="New milestone..."
                    value={newBeatTitle}
                    onChange={(e) => setNewBeatTitle(e.target.value)}
                    className="flex-1 text-xs border border-stone-200 rounded px-2 py-1 focus:outline-none"
                  />
                  <button
                    onClick={handleAddCustomBeat}
                    className="bg-brand-primary text-white text-[10px] px-2 py-1 rounded cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* MAIN PANEL */}
        <main className="flex-1 bg-stone-50 p-8 flex flex-col justify-center items-center min-w-0 overflow-y-auto">
          {selectedMilestone ? (
            <div className="max-w-xl w-full bg-white border border-stone-200 rounded-xl shadow-sm p-8 flex flex-col justify-between min-h-[350px]">
              {/* Card Header */}
              <div className="border-b border-stone-100 pb-4 mb-6 flex justify-between items-baseline">
                <div>
                  {project.mapMode === 'full-map' && (
                    <span className="text-[10px] text-brand-primary font-bold uppercase tracking-wider block mb-1">
                      Quest {selectedMilestone.order} of {project.milestones.length}
                    </span>
                  )}
                  <h2 className="text-2xl font-serif font-extrabold text-brand-text-primary tracking-tight">
                    {selectedMilestone.title}
                  </h2>
                </div>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 border rounded-full ${
                    selectedMilestone.status === 'complete'
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : selectedMilestone.status === 'active'
                        ? 'bg-blue-50 text-brand-primary border-blue-200'
                        : 'bg-stone-50 text-stone-500 border-stone-200'
                  }`}
                >
                  {selectedMilestone.status}
                </span>
              </div>

              {/* Coaching Copy Layers */}
              <div className="space-y-6 flex-1 mb-8">
                {/* Layer 1: What it is */}
                <div>
                  <h4 className="text-[10px] font-extrabold text-brand-text-secondary uppercase tracking-widest mb-1.5">
                    What It Is
                  </h4>
                  <p className="text-brand-text-primary text-sm leading-relaxed font-serif">
                    {selectedMilestone.whatItIs}
                  </p>
                </div>

                {/* Layer 2: Why it matters */}
                <div>
                  <h4 className="text-[10px] font-extrabold text-brand-text-secondary uppercase tracking-widest mb-1.5">
                    Why It Matters
                  </h4>
                  <p className="text-brand-text-primary text-sm leading-relaxed font-serif">
                    {selectedMilestone.whyItMatters}
                  </p>
                </div>

                {/* Layer 3: Resolved Prompt */}
                <div className="bg-blue-50/15 border-l-4 border-brand-primary p-4 rounded-r-lg">
                  <h4 className="text-[10px] font-extrabold text-brand-primary uppercase tracking-widest mb-1.5">
                    Your Quest Prompt
                  </h4>
                  <p className="text-brand-text-primary text-sm leading-relaxed font-serif italic font-medium">
                    {selectedMilestone.resolvedPrompt || selectedMilestone.promptTemplate}
                  </p>
                </div>
              </div>

              {/* Bottom Actions */}
              {selectedMilestone.status === 'active' ? (
                <div className="space-y-3">
                  <button
                    onClick={openCheckIn}
                    className="w-full bg-brand-primary hover:bg-blue-700 text-white font-medium text-sm py-3 px-4 rounded-lg shadow-sm transition cursor-pointer"
                  >
                    Mark Complete & Check-In
                  </button>
                  <p className="text-[10px] text-stone-400 leading-relaxed text-center font-medium max-w-sm mx-auto">
                    💡 <strong>How it works:</strong> Write this beat in your external editor (Word,
                    Scrivener, Docs, etc.) using the quest prompt above. Once you complete drafting
                    the scene, click above to log your choices into your Codex, unlock the next
                    milestone, and claim a booster reward!
                  </p>
                </div>
              ) : selectedMilestone.status === 'complete' ? (
                <div className="text-center text-[11px] text-green-600 font-medium py-2.5 bg-green-50/50 border border-green-155 rounded-lg">
                  ✓ Scene complete! Decisions and unlocked reward have been logged in your Story
                  Codex.
                </div>
              ) : (
                <div className="text-center text-[11px] text-stone-400 font-medium py-2.5 bg-stone-50 border border-dashed border-stone-200 rounded-lg">
                  🔒 Locked beat. Complete your current active quest to reveal and unlock this
                  stage.
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-stone-400 font-serif">No milestone selected.</div>
          )}
        </main>
      </div>

      {/* 3. DORMANT RE-ENTRY FLOW OVERLAY */}
      {reEntryOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-md flex items-center justify-center p-6 select-none">
          <div className="max-w-md w-full bg-white border border-stone-200 rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-serif font-extrabold text-brand-text-primary text-center mb-1">
              Welcome back to &ldquo;{project.title}&rdquo;
            </h2>
            <p className="text-brand-text-secondary text-xs text-center mb-6">
              Let&apos;s ease back into your narrative flow.
            </p>

            <div className="bg-stone-50 border border-stone-100 rounded-xl p-4 text-xs space-y-3 mb-6 text-left">
              <div>
                <strong className="text-brand-text-secondary block uppercase tracking-wider text-[9px] mb-0.5">
                  Where you left off:
                </strong>
                <p className="text-brand-text-primary leading-relaxed font-medium">
                  {project.milestones.filter((m) => m.status === 'complete').slice(-1)[0]?.title ||
                    'Just starting out'}{' '}
                  — character agency tendency is currently{' '}
                  <strong className="text-brand-primary uppercase">
                    {project.storyState.protagonistTendency}
                  </strong>
                  .
                </p>
              </div>
              <div>
                <strong className="text-brand-text-secondary block uppercase tracking-wider text-[9px] mb-0.5">
                  Your active quest:
                </strong>
                <p className="text-brand-text-primary font-bold text-sm font-serif">
                  {currentActiveMilestone?.title || 'Adventure Outline complete'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 text-left mb-6">
              <label
                htmlFor="reentryThoughts"
                className="text-xs font-bold uppercase text-brand-text-secondary"
              >
                Warm-Up Reflection (Optional)
              </label>
              <span className="text-xs text-brand-text-primary font-medium">
                What&apos;s one thing you&apos;ve been thinking about this story while away?
              </span>
              <textarea
                id="reentryThoughts"
                rows={3}
                placeholder="Thoughts on characters, a dialog snippet, or a scene detail..."
                value={warmUpText}
                onChange={(e) => setWarmUpText(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary resize-none"
              />
            </div>

            <button
              onClick={handleWarmUpSubmit}
              className="w-full bg-brand-primary hover:bg-blue-700 text-white font-medium text-sm py-2.5 px-4 rounded-lg shadow-sm transition duration-150 cursor-pointer text-center"
            >
              Continue the Journey
            </button>
          </div>
        </div>
      )}

      {/* 4. FOW REVEAL takover Overlay */}
      <AnimatePresence>
        {fowReveal && revealMilestone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-stone-950 flex flex-col justify-center items-center p-8 select-none"
          >
            <div className="max-w-md w-full text-center">
              <span className="text-[10px] text-brand-reward font-bold uppercase tracking-widest block mb-4 animate-pulse">
                New Quest Unlocked
              </span>

              {/* Title fades in first */}
              {revealStep >= 2 && (
                <motion.h2
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="text-3xl md:text-4xl font-serif font-extrabold text-white tracking-tight leading-tight mb-8"
                >
                  {revealMilestone.title}
                </motion.h2>
              )}

              {/* Coaching descriptions fade in next */}
              {revealStep >= 3 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1 }}
                  className="space-y-4 text-stone-300 text-sm leading-relaxed"
                >
                  <p className="italic">&ldquo;{revealMilestone.whatItIs}&rdquo;</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Reward Loading Overlay */}
      <AnimatePresence>
        {isGeneratingReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-stone-950/60 backdrop-blur-sm select-none"
          >
            <div className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center text-center max-w-sm">
              <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mb-6"></div>
              <h3 className="text-xl font-serif font-bold text-brand-text-primary mb-2">
                Weaving the Threads...
              </h3>
              <p className="text-sm text-brand-text-secondary">
                Consulting the muse to generate your reward.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. MODALS & TAKE-OVERS */}

      {/* Check-In Modal */}
      <CheckInModal
        isOpen={checkInOpen}
        milestoneTitle={currentActiveMilestone?.title || ''}
        milestoneId={currentActiveMilestone?.id || ''}
        questions={checkInQuestions}
        onSubmit={handleCheckInSubmit}
        onClose={closeCheckIn}
      />

      {/* Reward Modal */}
      <RewardModal isOpen={rewardOpen} reward={activeReward} onClose={handleRewardDismiss} />

      {/* Codex Drawer */}
      <CodexDrawer project={project} isOpen={codexOpen} onClose={closeCodex} />

      {/* Celebration takeover Scene */}
      <CelebrationScene
        isOpen={celebrationOpen}
        project={project}
        onSavePrompt={(ans): Promise<void> => saveClosingPrompt(project.id, ans)}
        onClose={(): void => {
          dismissCelebration()
          navigate('/')
        }}
      />
    </div>
  )
}
