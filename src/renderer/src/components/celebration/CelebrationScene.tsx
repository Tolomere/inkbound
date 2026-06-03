import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Project } from '../../../../types'
import { getDurationLabel } from '../../../../utils/durationLabel'

interface CelebrationSceneProps {
  isOpen: boolean
  project: Project
  onSavePrompt: (answer: string) => Promise<void>
  onClose: () => void
}

export default function CelebrationScene({
  isOpen,
  project,
  onSavePrompt,
  onClose
}: CelebrationSceneProps): React.JSX.Element {
  const [closingAnswer, setClosingAnswer] = useState(() => project?.closingPromptAnswer || '')
  const [exportStatus, setExportStatus] = useState<{
    success: boolean
    error: string | null
  } | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [now] = useState(() => Date.now())

  // Reset/sync state when the celebration screen opens or project changes
  useEffect(() => {
    if (isOpen && project) {
      const t = setTimeout(() => {
        setClosingAnswer(project.closingPromptAnswer || '')
        setExportStatus(null)
      }, 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [isOpen, project])

  if (!isOpen) return <></>

  const durationMs =
    project.completedAt && project.createdAt
      ? new Date(project.completedAt).getTime() - new Date(project.createdAt).getTime()
      : now - new Date(project.createdAt).getTime()

  const durationLabel = getDurationLabel(durationMs)

  const handleExport = async (): Promise<void> => {
    setIsExporting(true)
    setExportStatus(null)
    try {
      const success = await window.electronStore.exportRecord(project)
      if (success) {
        setExportStatus({ success: true, error: null })
      }
    } catch (err: unknown) {
      console.error('Export failed:', err)
      setExportStatus({
        success: false,
        error: "Couldn't save the file. Try renaming it in the Save dialog."
      })
    } finally {
      setIsExporting(false)
    }
  }

  const handleClose = async (): Promise<void> => {
    if (closingAnswer.trim()) {
      await onSavePrompt(closingAnswer.trim())
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto select-none bg-stone-50/90 backdrop-blur-md flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl w-full bg-white border border-stone-200 rounded-2xl shadow-2xl p-8 relative overflow-hidden my-8"
      >
        {/* Confetti decoration */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-500 via-amber-500 to-green-500" />

        {/* Animated Trophy badge */}
        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-100 shadow-sm animate-bounce">
          <span className="text-4xl">🏆</span>
        </div>

        <h1 className="text-4xl font-serif font-extrabold text-brand-text-primary text-center mb-2 tracking-tight">
          Adventure Complete!
        </h1>
        <p className="text-brand-text-secondary text-sm text-center mb-8">
          You finished the first draft of{' '}
          <strong className="text-brand-primary">&ldquo;{project.title}&rdquo;</strong>.
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 bg-stone-50 border border-stone-100 rounded-xl p-5 text-left text-xs">
          <div className="space-y-2">
            <h3 className="font-serif font-bold text-stone-700 uppercase tracking-wider text-[10px] border-b border-stone-200 pb-1">
              Stats & Journey
            </h3>
            <p>
              <strong>Genre:</strong> {project.genre}
            </p>
            <p>
              <strong>Milestones:</strong> {project.milestones.length} completed beats
            </p>
            <p>
              <strong>Duration:</strong> {durationLabel}
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-serif font-bold text-stone-700 uppercase tracking-wider text-[10px] border-b border-stone-200 pb-1">
              Protagonist Arc
            </h3>
            <p>
              <strong>Agency:</strong> {project.storyState.protagonistTendency.toUpperCase()}
            </p>
            <p>
              <strong>Key Decisions:</strong> {project.storyState.decisionsList.length} logged
            </p>
            <p>
              <strong>Themes:</strong>{' '}
              {project.storyState.thematicThreads.length > 0
                ? project.storyState.thematicThreads.slice(0, 3).join(', ')
                : 'None detected'}
            </p>
          </div>
        </div>

        {/* Closing Prompt */}
        <div className="flex flex-col gap-2 mb-8 text-left">
          <label
            htmlFor="closingRef"
            className="text-xs font-bold uppercase text-brand-text-secondary"
          >
            Final Story Reflection (Optional)
          </label>
          <span className="text-xs text-brand-text-primary font-medium">
            What surprised you most about this story?
          </span>
          <textarea
            id="closingRef"
            rows={3}
            placeholder="e.g. I didn't expectMaya to make that sacrifice, but it felt right..."
            value={closingAnswer}
            onChange={(e): void => setClosingAnswer(e.target.value)}
            className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary resize-none"
          />
        </div>

        {/* Feedback for exports */}
        {exportStatus && (
          <div
            className={`p-3 rounded-lg text-xs font-medium mb-6 text-left ${
              exportStatus.success
                ? 'bg-green-50 text-green-700 border border-green-100'
                : 'bg-red-50 text-red-700 border border-red-100'
            }`}
          >
            {exportStatus.success
              ? '✓ Journey Record exported successfully!'
              : `✕ ${exportStatus.error}`}
          </div>
        )}

        {/* Footer Navigation Buttons */}
        <div className="flex flex-col md:flex-row gap-3 pt-4 border-t border-stone-100">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 font-semibold text-sm py-2.5 px-4 rounded-lg transition duration-150 cursor-pointer text-center"
          >
            {isExporting ? 'Exporting...' : '💾 Export Journey Record'}
          </button>

          <button
            onClick={handleClose}
            className="flex-1 bg-brand-primary hover:bg-blue-700 text-white font-semibold text-sm py-2.5 px-4 rounded-lg shadow-sm transition duration-150 cursor-pointer text-center"
          >
            Return to Quest Board
          </button>
        </div>
      </motion.div>
    </div>
  )
}
