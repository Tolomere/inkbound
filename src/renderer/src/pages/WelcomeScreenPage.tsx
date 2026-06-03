import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSettingsStore } from '../../../store/settingsStore'
import { useUIStore } from '../../../store/uiStore'

export default function WelcomeScreenPage(): React.JSX.Element {
  const navigate = useNavigate()
  const updateSettings = useSettingsStore((state) => state.updateSettings)
  const hasLaunchedBefore = useSettingsStore((state) => state.settings.hasLaunchedBefore)
  const dismissWelcome = useUIStore((state) => state.dismissWelcome)

  const handleStart = async (): Promise<void> => {
    if (!hasLaunchedBefore) {
      await updateSettings({ hasLaunchedBefore: true })
    }
    dismissWelcome()
    navigate('/')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-bg px-6 select-none relative overflow-hidden">
      {/* Decorative background shapes */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-50/40 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-50/40 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="max-w-2xl w-full text-center relative z-10"
      >
        {/* App Logo Emblem */}
        <div className="w-20 h-20 bg-brand-primary rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-md">
          <svg
            className="w-10 h-10 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
        </div>

        <h1 className="text-5xl font-serif font-bold text-brand-text-primary mb-3 tracking-tight">
          Inkbound
        </h1>
        <p className="text-brand-primary font-medium text-lg mb-10 font-sans tracking-wide uppercase text-xs">
          Drafting is an adventure.
        </p>

        <blockquote className="text-xl font-serif text-brand-text-secondary italic leading-relaxed max-w-xl mx-auto mb-12 border-l-4 border-amber-400 pl-6 text-left">
          &ldquo;Your story deserves to be finished. Inkbound turns your first draft into a series
          of quests &mdash; guiding you beat by beat, celebrating every milestone, and keeping your
          story&apos;s details close at hand when you need them.&rdquo;
        </blockquote>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleStart}
          className="bg-brand-primary hover:bg-blue-700 text-white font-medium text-base py-3.5 px-8 rounded-xl shadow-sm hover:shadow transition duration-150 cursor-pointer inline-flex items-center gap-2"
        >
          Proceed to Quest Board
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </motion.button>
      </motion.div>
    </div>
  )
}
