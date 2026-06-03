import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Reward } from '../../../../types'

interface RewardModalProps {
  isOpen: boolean
  reward: Reward | null
  onClose: () => void
}

export default function RewardModal({
  isOpen,
  reward,
  onClose
}: RewardModalProps): React.JSX.Element {
  return (
    <AnimatePresence>
      {isOpen && reward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center select-none overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-950/40 backdrop-blur-xs"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative bg-white border border-stone-200 rounded-2xl max-w-md w-full shadow-2xl p-8 text-center z-10 m-4"
          >
            {/* Sparkle Icon */}
            <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-5 border border-amber-100">
              <span className="text-3xl text-brand-reward animate-pulse">✨</span>
            </div>

            <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-200 font-bold uppercase tracking-widest px-3 py-0.5 rounded-full">
              {reward.type.replace('-', ' ')} Unlocked
            </span>

            <h2 className="text-2xl font-serif font-extrabold text-brand-text-primary mt-4 mb-3">
              {reward.title}
            </h2>

            <p className="text-brand-text-secondary text-sm leading-relaxed mb-4 bg-stone-50 border border-stone-100 p-4 rounded-xl italic">
              &ldquo;{reward.content}&rdquo;
            </p>

            <div className="bg-amber-50/20 border border-amber-250/50 rounded-xl p-3.5 text-[11px] text-stone-650 leading-relaxed text-left mb-6 font-medium font-sans">
              💡 <strong>How to use this:</strong>{' '}
              {reward.type === 'complication-card'
                ? 'Inject this sudden plot twist, challenge, or obstacle into your manuscript during your next writing session to escalate the stakes.'
                : reward.type === 'character-prompt'
                  ? "Use this psychological prompt to explore your protagonist's inner thoughts, secrets, or relationships in upcoming scenes."
                  : reward.type === 'world-detail'
                    ? 'Incorporate this lore, custom, or environmental element into your next scene description to make your setting feel richer and more grounded.'
                    : "Refer to this detail to break writer's block and enrich your next drafting session."}
            </div>

            <button
              onClick={onClose}
              className="w-full bg-brand-primary hover:bg-blue-700 text-white font-medium text-sm py-2.5 px-4 rounded-lg shadow-sm transition duration-150 cursor-pointer"
            >
              Add to Story Codex
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
