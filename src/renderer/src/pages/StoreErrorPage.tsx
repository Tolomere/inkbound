import React, { useState } from 'react'

interface StoreErrorPageProps {
  hasBackup: boolean
  errorReason: string
  onReload: () => void
}

export default function StoreErrorPage({
  hasBackup,
  errorReason,
  onReload
}: StoreErrorPageProps): React.JSX.Element {
  const [isProcessing, setIsProcessing] = useState(false)
  const [opError, setOpError] = useState<string | null>(null)

  const handleRestore = async (): Promise<void> => {
    setIsProcessing(true)
    setOpError(null)
    try {
      const res = await window.electronStore.restore()
      if (res.success) {
        onReload()
      } else {
        setOpError(res.error || 'Failed to restore backup.')
      }
    } catch (err: unknown) {
      const error = err as Error
      setOpError(error.message || 'An unexpected error occurred during restore.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReset = async (): Promise<void> => {
    const confirmed = window.confirm(
      'Are you absolutely sure you want to start fresh? This will delete all your local stories and settings permanently!'
    )
    if (!confirmed) return

    setIsProcessing(true)
    setOpError(null)
    try {
      const res = await window.electronStore.reset()
      if (res.success) {
        onReload()
      } else {
        setOpError(res.error || 'Failed to reset store.')
      }
    } catch (err: unknown) {
      const error = err as Error
      setOpError(error.message || 'An unexpected error occurred during reset.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-bg px-6 py-12 select-none">
      <div className="max-w-md w-full bg-white border border-stone-200 rounded-xl shadow-sm p-8 text-center">
        {/* Warning Icon */}
        <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-8 h-8 text-brand-reward"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-serif font-bold text-brand-text-primary mb-4">
          Data Integrity Issue
        </h1>

        {hasBackup ? (
          <p className="text-brand-text-secondary text-sm leading-relaxed mb-6">
            Something went wrong with your story data. We found a backup from your last session —
            restore it to pick up where you left off.
          </p>
        ) : (
          <p className="text-brand-text-secondary text-sm leading-relaxed mb-6">
            Something went wrong with your story data. No backup was found.
          </p>
        )}

        {errorReason && (
          <div className="bg-stone-50 border border-stone-100 rounded-lg p-3 text-left text-xs font-mono text-stone-500 mb-6 max-h-32 overflow-y-auto">
            <strong>Error Details:</strong> {errorReason}
          </div>
        )}

        {opError && (
          <div className="bg-red-50 border border-red-100 text-red-700 rounded-lg p-3 text-xs text-left mb-6">
            {opError}
          </div>
        )}

        <div className="flex flex-col gap-3">
          {hasBackup && (
            <button
              onClick={handleRestore}
              disabled={isProcessing}
              className="w-full bg-brand-primary hover:bg-blue-700 text-white font-medium text-sm py-2.5 px-4 rounded-lg transition duration-150 disabled:opacity-50 cursor-pointer"
            >
              {isProcessing ? 'Restoring...' : 'Restore from backup'}
            </button>
          )}

          <button
            onClick={handleReset}
            disabled={isProcessing}
            className={`w-full font-medium text-sm py-2 px-4 rounded-lg transition duration-150 disabled:opacity-50 cursor-pointer ${
              hasBackup
                ? 'bg-transparent text-stone-500 hover:text-stone-700 text-xs mt-2 underline'
                : 'bg-brand-primary hover:bg-blue-700 text-white py-2.5'
            }`}
          >
            Start fresh
          </button>
        </div>
      </div>
    </div>
  )
}
