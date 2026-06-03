import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Question, CheckInAnswers } from '../../../../types'

interface CheckInModalProps {
  isOpen: boolean
  milestoneTitle: string
  milestoneId: string
  questions: Question[]
  onSubmit: (answers: CheckInAnswers) => void
  onClose: () => void
}

export default function CheckInModal({
  isOpen,
  milestoneTitle,
  milestoneId,
  questions,
  onSubmit,
  onClose
}: CheckInModalProps): React.JSX.Element {
  // Store form answers in an object keyed by questionId
  const [answers, setAnswers] = useState<Record<string, string>>({})

  // Reset answers when the modal opens or the milestone changes
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => {
        setAnswers({})
      }, 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [isOpen, milestoneId])

  const handleTextChange = (qId: string, val: string): void => {
    setAnswers({
      ...answers,
      [qId]: val
    })
  }

  const isFormValid = (): boolean => {
    // Check if every question has an answer containing at least one character
    return questions.every((q) => {
      const ans = answers[q.questionId]
      return ans !== undefined && ans.trim().length > 0
    })
  }

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault()
    if (!isFormValid()) return

    const formattedAnswers: CheckInAnswers = {
      milestoneId,
      answers: questions.map((q) => ({
        questionId: q.questionId,
        tier: q.tier,
        question: q.question,
        answer: answers[q.questionId].trim()
      })),
      submittedAt: new Date().toISOString()
    }

    onSubmit(formattedAnswers)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/30 backdrop-blur-xs"
          />

          {/* Modal Wrapper */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative bg-white border border-stone-200 rounded-2xl max-w-lg w-full shadow-2xl p-8 z-10 my-8 select-none"
          >
            {/* Header */}
            <div className="mb-6 border-b border-stone-100 pb-4 flex justify-between items-start">
              <div>
                <span className="text-[10px] bg-stone-100 text-stone-500 font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  Check-In Review
                </span>
                <h2 className="text-xl font-serif font-bold text-brand-text-primary mt-2">
                  Complete Quest: {milestoneTitle}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="text-stone-400 hover:text-stone-600 font-bold text-xl cursor-pointer p-1"
                aria-label="Close Check-In"
              >
                ×
              </button>
            </div>

            {/* Questions Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {questions.map((q) => {
                // Tier Badge info
                let tierLabel = 'Universal'
                let tierColor = 'bg-stone-50 text-stone-600 border-stone-200'
                if (q.tier === 2) {
                  tierLabel = 'Framework specific'
                  tierColor = 'bg-blue-50 text-brand-primary border-blue-100'
                } else if (q.tier === 3) {
                  tierLabel = 'Story specific'
                  tierColor = 'bg-amber-50/50 text-brand-reward border-amber-200'
                }

                return (
                  <div key={q.questionId} className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center mb-1">
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded-full ${tierColor}`}
                      >
                        {tierLabel}
                      </span>
                    </div>
                    <label
                      htmlFor={`q-${q.questionId}`}
                      className="text-xs font-semibold text-brand-text-primary"
                    >
                      {q.question}
                    </label>
                    <textarea
                      id={`q-${q.questionId}`}
                      rows={2}
                      placeholder="Write a sentence or two... (accepted answers include N/A or not sure)"
                      value={answers[q.questionId] || ''}
                      onChange={(e): void => handleTextChange(q.questionId, e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary resize-none"
                    />
                  </div>
                )
              })}

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-4 border-t border-stone-100 mt-8">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-stone-500 hover:text-stone-700 font-semibold text-sm transition cursor-pointer"
                >
                  Go Back
                </button>
                <button
                  type="submit"
                  disabled={!isFormValid()}
                  className="bg-brand-primary hover:bg-blue-700 disabled:opacity-50 text-white font-medium text-sm py-2.5 px-6 rounded-lg transition duration-150 cursor-pointer"
                >
                  Submit Check-In
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
