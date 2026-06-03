import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { frameworks, frameworkList } from '../../../data/frameworks'
import { useSettingsStore } from '../../../store/settingsStore'
import { FrameworkId } from '../../../types'

interface EditableBeat {
  id: string
  title: string
  whatItIs: string
  whyItMatters: string
  promptTemplate: string
  isCustom: boolean
  originalTemplateOrder?: number
}

export default function CustomFrameworkEditorPage(): React.JSX.Element {
  const navigate = useNavigate()
  const settings = useSettingsStore((state) => state.settings)
  const enabledFrameworks = settings.enabledFrameworks || [
    'save-the-cat',
    'heros-journey',
    'mckee',
    'three-act',
    'fichtean-curve',
    'story-circle'
  ]

  const baseTemplates = frameworkList.filter((f) => enabledFrameworks.includes(f.id))

  // Wizard state: 'select' (pick starting framework) or 'edit' (edit beats)
  const [mode, setMode] = useState<'select' | 'edit'>('select')

  const [beats, setBeats] = useState<EditableBeat[]>([])
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  const handleSelectBase = (frameworkId: FrameworkId): void => {
    // Load milestones from template
    const framework = frameworks[frameworkId]
    if (framework) {
      const initialBeats = framework.milestoneTemplates.map((t) => ({
        id: `milestone-${frameworkId}-${t.order}-${Math.random().toString(36).substring(2, 5)}`,
        title: t.title,
        whatItIs: t.whatItIs,
        whyItMatters: t.whyItMatters,
        promptTemplate: t.promptTemplate,
        isCustom: false,
        originalTemplateOrder: t.order
      }))
      setBeats(initialBeats)
    } else {
      // Empty slate custom
      setBeats([])
    }
    setMode('edit')
  }

  const handleAddBeat = (): void => {
    const newBeat: EditableBeat = {
      id: `milestone-custom-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      title: 'New Beat',
      whatItIs: "A milestone you've defined for your story.",
      whyItMatters: 'You know best why this moment matters. Use this space to write it.',
      promptTemplate:
        "What needs to happen in this part of {protagonist}'s story? What does this moment cost or reveal?",
      isCustom: true
    }
    setBeats([...beats, newBeat])
  }

  const handleRemoveBeat = (index: number): void => {
    const beat = beats[index]
    const confirmed = window.confirm(`Remove "${beat.title}" from your quest?`)
    if (confirmed) {
      setBeats(beats.filter((_, idx) => idx !== index))
    }
  }

  const handleRenameBeat = (index: number, newTitle: string): void => {
    const updated = [...beats]
    updated[index] = { ...updated[index], title: newTitle, isCustom: true }
    setBeats(updated)
  }

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, index: number): void => {
    setDraggedIndex(index)
    // Required for Firefox
    e.dataTransfer.setData('text/plain', index.toString())
  }

  const handleDragOver = (e: React.DragEvent): void => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, dropIndex: number): void => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === dropIndex) return

    const reorderedBeats = [...beats]
    const [draggedItem] = reorderedBeats.splice(draggedIndex, 1)
    reorderedBeats.splice(dropIndex, 0, draggedItem)

    // Mark moved templates as custom if they changed orders
    const finalBeats = reorderedBeats.map((b, idx) => {
      const orderChanged =
        b.originalTemplateOrder !== undefined && b.originalTemplateOrder !== idx + 1
      if (orderChanged && !b.isCustom) {
        return { ...b, isCustom: true }
      }
      return b
    })

    setBeats(finalBeats)
    setDraggedIndex(null)
  }

  // Keyboard reorder helpers
  const handleMoveUp = (index: number): void => {
    if (index === 0) return
    const reordered = [...beats]
    const temp = reordered[index]
    reordered[index] = reordered[index - 1]
    reordered[index - 1] = temp
    setBeats(reordered)
  }

  const handleMoveDown = (index: number): void => {
    if (index === beats.length - 1) return
    const reordered = [...beats]
    const temp = reordered[index]
    reordered[index] = reordered[index + 1]
    reordered[index + 1] = temp
    setBeats(reordered)
  }

  const handleConfirm = (): void => {
    if (beats.length === 0) {
      alert('You must define at least one beat for your custom framework!')
      return
    }
    // Save to session storage
    sessionStorage.setItem('inkbound_ob_custom_milestones', JSON.stringify(beats))
    sessionStorage.setItem('inkbound_ob_framework', 'custom')

    // Return to setup wizard
    navigate('/new')
  }

  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-brand-bg px-6 py-10 select-none flex flex-col justify-center">
        <div className="max-w-xl mx-auto w-full bg-white border border-stone-200 rounded-xl shadow-sm p-8 text-center">
          <h2 className="text-2xl font-serif font-bold text-brand-text-primary mb-2">
            Select a Starting Template
          </h2>
          <p className="text-brand-text-secondary text-sm mb-8">
            Choose an existing narrative template to modify, or start editing immediately.
          </p>

          <div className="space-y-4 text-left">
            {baseTemplates.map((t) => (
              <button
                key={t.id}
                onClick={() => handleSelectBase(t.id)}
                className="w-full bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-xl p-4 font-serif font-bold text-lg text-brand-text-primary transition text-left cursor-pointer flex justify-between items-center"
              >
                Modify {t.name}
                <span className="text-xs bg-stone-200 font-sans font-semibold text-stone-600 px-3 py-1 rounded-full">
                  {t.milestoneTemplates.length} beats
                </span>
              </button>
            ))}
            <button
              onClick={() => handleSelectBase('custom')}
              className="w-full bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-xl p-4 font-serif font-bold text-lg text-brand-text-primary transition text-left cursor-pointer flex justify-between items-center"
            >
              Start from Scratch
              <span className="text-xs bg-stone-200 font-sans font-semibold text-stone-600 px-3 py-1 rounded-full">
                0 beats
              </span>
            </button>
          </div>

          <button
            onClick={() => navigate('/new')}
            className="text-stone-500 hover:text-stone-700 font-semibold text-sm transition mt-8 cursor-pointer underline block mx-auto"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-brand-bg px-6 py-10 select-none">
      <div className="max-w-2xl mx-auto bg-white border border-stone-200 rounded-xl shadow-sm p-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-serif font-bold text-brand-text-primary">
              Customize Your Beats
            </h2>
            <p className="text-brand-text-secondary text-xs">
              Drag to reorder, inline-edit titles, and add or delete milestones.
            </p>
          </div>
          <button
            onClick={handleAddBeat}
            className="bg-stone-100 hover:bg-stone-200 text-brand-primary border border-stone-200 text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 cursor-pointer transition"
          >
            ➕ Add Beat
          </button>
        </div>

        {/* Beats List */}
        <div className="space-y-2 max-h-[450px] overflow-y-auto pr-2 border border-stone-100 p-2 rounded-lg bg-stone-50/50">
          {beats.length === 0 ? (
            <p className="text-center text-xs text-stone-400 py-10">
              No beats defined yet. Click &ldquo;Add Beat&rdquo; to begin.
            </p>
          ) : (
            beats.map((beat, idx) => (
              <div
                key={beat.id}
                draggable
                onDragStart={(e): void => handleDragStart(e, idx)}
                onDragOver={handleDragOver}
                onDrop={(e): void => handleDrop(e, idx)}
                className={`p-3 bg-white border border-stone-200 rounded-lg flex items-center justify-between shadow-sm cursor-grab active:cursor-grabbing hover:border-brand-primary transition duration-100 ${
                  draggedIndex === idx ? 'opacity-40 border-dashed border-stone-300' : ''
                }`}
              >
                {/* Drag handle & Order */}
                <div className="flex items-center gap-3 flex-1 mr-4">
                  <span className="text-stone-300">☰</span>
                  <span className="text-[10px] font-bold text-stone-400 font-mono w-4">
                    {idx + 1}
                  </span>
                  {/* Inline edit title */}
                  <input
                    type="text"
                    value={beat.title}
                    onChange={(e) => handleRenameBeat(idx, e.target.value)}
                    className="flex-1 font-serif text-sm font-semibold text-brand-text-primary focus:outline-none border-b border-transparent focus:border-stone-300 py-0.5"
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleMoveUp(idx)}
                    disabled={idx === 0}
                    className="p-1 hover:bg-stone-100 rounded text-stone-400 disabled:opacity-30 cursor-pointer"
                    title="Move Up"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => handleMoveDown(idx)}
                    disabled={idx === beats.length - 1}
                    className="p-1 hover:bg-stone-100 rounded text-stone-400 disabled:opacity-30 cursor-pointer"
                    title="Move Down"
                  >
                    ▼
                  </button>
                  <button
                    onClick={() => handleRemoveBeat(idx)}
                    className="p-1 hover:bg-red-50 hover:text-red-500 rounded text-stone-400 ml-1 cursor-pointer transition"
                    title="Delete Beat"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-stone-100">
          <button
            onClick={() => setMode('select')}
            className="text-stone-500 hover:text-stone-700 font-semibold text-sm transition cursor-pointer"
          >
            Change Template
          </button>

          <button
            onClick={handleConfirm}
            className="bg-brand-primary hover:bg-blue-700 text-white font-medium text-sm py-2.5 px-6 rounded-lg shadow-sm transition duration-150 cursor-pointer"
          >
            Save & Continue
          </button>
        </div>
      </div>
    </div>
  )
}
