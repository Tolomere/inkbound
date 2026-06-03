import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '../../../store/projectStore'
import { useSettingsStore } from '../../../store/settingsStore'
import { frameworkList } from '../../../data/frameworks'
import { Genre, FrameworkId, Milestone } from '../../../types'

export default function ProjectSetupPage(): React.JSX.Element {
  const navigate = useNavigate()
  const { createProject } = useProjectStore()
  const settings = useSettingsStore((state) => state.settings)
  const enabledFrameworks = settings.enabledFrameworks || [
    'save-the-cat',
    'heros-journey',
    'mckee',
    'three-act',
    'fichtean-curve',
    'story-circle'
  ]

  // Form State
  const [activeHelp, setActiveHelp] = useState<string | null>(null)
  const [genre, setGenre] = useState<Genre>(
    () => (sessionStorage.getItem('inkbound_ob_genre') as Genre) || 'Fantasy'
  )
  const [framework, setFramework] = useState<FrameworkId>(() => {
    const saved = sessionStorage.getItem('inkbound_ob_framework') as FrameworkId
    if (saved && (saved === 'custom' || enabledFrameworks.includes(saved))) {
      return saved
    }
    return enabledFrameworks[0] || 'custom'
  })
  const [title, setTitle] = useState(() => sessionStorage.getItem('inkbound_ob_title') || '')
  const [premise, setPremise] = useState(() => sessionStorage.getItem('inkbound_ob_premise') || '')
  const [protagonistName, setProtagonistName] = useState(
    () => sessionStorage.getItem('inkbound_ob_protagonistName') || ''
  )
  const [protagonistDesc, setProtagonistDesc] = useState(
    () => sessionStorage.getItem('inkbound_ob_protagonistDesc') || ''
  )
  const [antagonist, setAntagonist] = useState(
    () => sessionStorage.getItem('inkbound_ob_antagonist') || ''
  )
  const [mapMode, setMapMode] = useState<'full-map' | 'fog-of-war'>('fog-of-war')

  // Onboarding Wizard Steps
  // 1: Genre, 2: Framework, 3: Setup Fields, 4: Map Choice
  const [step, setStep] = useState(() => {
    const savedFramework = sessionStorage.getItem('inkbound_ob_framework')
    return savedFramework === 'custom' ? 3 : 1
  })

  const saveWizardState = (): void => {
    sessionStorage.setItem('inkbound_ob_genre', genre)
    sessionStorage.setItem('inkbound_ob_framework', framework)
    sessionStorage.setItem('inkbound_ob_title', title)
    sessionStorage.setItem('inkbound_ob_premise', premise)
    sessionStorage.setItem('inkbound_ob_protagonistName', protagonistName)
    sessionStorage.setItem('inkbound_ob_protagonistDesc', protagonistDesc)
    sessionStorage.setItem('inkbound_ob_antagonist', antagonist)
  }

  const handleNext = (): void => {
    if (step === 2 && framework === 'custom') {
      saveWizardState()
      navigate('/new/custom-framework')
    } else {
      setStep(step + 1)
    }
  }

  const handleBack = (): void => {
    if (step === 1) {
      // Clear wizard state and return to dashboard
      sessionStorage.clear()
      navigate('/')
    } else {
      setStep(step - 1)
    }
  }

  const handleSubmit = async (): Promise<void> => {
    // Collect custom milestones if any are stored
    let customMilestones: Omit<Milestone, 'status' | 'resolvedPrompt'>[] | undefined
    if (framework === 'custom') {
      const customMilestonesStr = sessionStorage.getItem('inkbound_ob_custom_milestones')
      if (customMilestonesStr) {
        customMilestones = JSON.parse(customMilestonesStr)
      } else {
        alert('Please define some custom beats before completing setup!')
        navigate('/new/custom-framework')
        return
      }
    }

    try {
      const project = await createProject({
        title,
        genre,
        framework,
        premise,
        protagonist: { name: protagonistName, description: protagonistDesc },
        antagonizingForce: antagonist,
        mapMode,
        customMilestones
      })

      // Clear wizard state
      sessionStorage.clear()
      // Navigate to Active Quest
      navigate(`/project/${project.id}`)
    } catch (err: unknown) {
      const error = err as Error
      alert('Failed to create project: ' + error.message)
    }
  }

  // Genre selection screen helper
  const renderStep1Genre = (): React.JSX.Element => {
    const genres: { name: Genre; emoji: string; desc: string }[] = [
      { name: 'Fantasy', emoji: '🧝', desc: 'Magic, myth, and world-building' },
      { name: 'Sci-Fi', emoji: '🚀', desc: 'Tech, future, and exploration' },
      { name: 'Thriller', emoji: '🕵️', desc: 'Tension, mystery, and pacing' },
      { name: 'Romance', emoji: '💖', desc: 'Relationships, conflict, and emotion' },
      { name: 'Literary', emoji: '📖', desc: 'Character-driven prose and depth' },
      { name: 'Other', emoji: '📝', desc: 'Historical, memoirs, and new frontiers' }
    ]

    return (
      <div>
        <h2 className="text-2xl font-serif font-bold text-brand-text-primary mb-2 text-center">
          Select Your Genre
        </h2>
        <p className="text-brand-text-secondary text-sm mb-8 text-center max-w-md mx-auto">
          Choose a genre. This helps tailor the reward prompts and thematic suggestions.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {genres.map((g) => (
            <div
              key={g.name}
              onClick={() => setGenre(g.name)}
              className={`p-6 border rounded-xl shadow-sm cursor-pointer transition duration-150 flex flex-col items-center text-center ${
                genre === g.name
                  ? 'border-brand-primary bg-blue-50/20 text-brand-primary'
                  : 'border-stone-200 hover:border-stone-300 text-stone-700 bg-white'
              }`}
            >
              <span className="text-4xl mb-3">{g.emoji}</span>
              <h3 className="font-semibold text-sm mb-1">{g.name}</h3>
              <p className="text-[10px] text-stone-400 font-medium leading-tight">{g.desc}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Framework picker screen helper
  const renderStep2Framework = (): React.JSX.Element => {
    const filteredFrameworks = frameworkList.filter((f) => enabledFrameworks.includes(f.id))

    const options: { id: FrameworkId; name: string; beats: string; desc: string }[] = [
      ...filteredFrameworks.map((f) => ({
        id: f.id,
        name: f.name,
        beats: `${f.milestoneTemplates.length} beats`,
        desc: f.description
      })),
      {
        id: 'custom',
        name: 'Custom Structure',
        beats: 'Variable',
        desc: 'Design your own beat sheet from scratch or modify an existing template.'
      }
    ]

    return (
      <div>
        <h2 className="text-2xl font-serif font-bold text-brand-text-primary mb-2 text-center">
          Choose a Story Framework
        </h2>
        <p className="text-brand-text-secondary text-sm mb-8 text-center max-w-md mx-auto">
          Frameworks guide your narrative progression. Choose one that matches your writing style.
        </p>

        <div className="space-y-4">
          {options.map((opt) => (
            <div
              key={opt.id}
              onClick={() => setFramework(opt.id)}
              className={`p-5 border rounded-xl cursor-pointer transition duration-150 flex items-start gap-4 ${
                framework === opt.id
                  ? 'border-brand-primary bg-blue-50/20'
                  : 'border-stone-200 hover:border-stone-300 bg-white'
              }`}
            >
              <div className="pt-0.5">
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                    framework === opt.id
                      ? 'border-brand-primary bg-brand-primary'
                      : 'border-stone-300'
                  }`}
                >
                  {framework === opt.id && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                </div>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-baseline mb-1">
                  <h3
                    className={`font-serif font-bold text-lg ${framework === opt.id ? 'text-brand-primary' : 'text-brand-text-primary'}`}
                  >
                    {opt.name}
                  </h3>
                  <span className="text-[10px] bg-stone-100 text-stone-500 font-semibold px-2 py-0.5 rounded-full">
                    {opt.beats}
                  </span>
                </div>
                <p className="text-brand-text-secondary text-xs">{opt.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderHelpIcon = (id: string, text: string): React.JSX.Element => {
    const isOpen = activeHelp === id
    return (
      <div className="relative inline-block ml-1.5 align-middle select-none">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setActiveHelp(isOpen ? null : id)
          }}
          className="w-3.5 h-3.5 rounded-full bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-500 font-bold text-[9px] flex items-center justify-center cursor-pointer select-none focus:outline-none"
          title="Click for writing guidance"
        >
          ?
        </button>
        {isOpen && (
          <div className="absolute left-0 mt-1.5 w-64 bg-stone-900 text-white text-xs p-3 rounded-lg shadow-xl z-30 leading-relaxed border border-stone-800 normal-case font-normal font-sans text-left">
            <div className="flex justify-between items-start gap-2 mb-1.5">
              <span className="font-bold text-[9px] text-amber-400 uppercase tracking-wider">
                Writing Guide
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setActiveHelp(null)
                }}
                className="text-stone-400 hover:text-white font-bold text-[9px] px-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            {text}
          </div>
        )}
      </div>
    )
  }

  // Setup fields helper
  const renderStep3Fields = (): React.JSX.Element => {
    return (
      <div>
        <h2 className="text-2xl font-serif font-bold text-brand-text-primary mb-2 text-center">
          Story Foundations
        </h2>
        <p className="text-brand-text-secondary text-sm mb-8 text-center max-w-md mx-auto">
          Introduce your core elements. These customize your milestone prompts and coaching guides.
        </p>

        <div className="space-y-5">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="titleField"
              className="text-xs font-bold uppercase text-brand-text-secondary flex items-center"
            >
              Story Title (Optional)
              {renderHelpIcon(
                'title',
                'Give your quest a working title. If left blank, Inkbound will automatically generate a title for you based on your protagonist and genre selection.'
              )}
            </label>
            <input
              id="titleField"
              type="text"
              placeholder="Leave blank to generate automatic title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
            />
          </div>

          {/* Premise */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="premiseField"
              className="text-xs font-bold uppercase text-brand-text-secondary flex items-center"
            >
              Premise / Elevator Pitch
              {renderHelpIcon(
                'premise',
                "Summarize your story's core conflict in 1-2 sentences. What is the setting, who is the main character, and what is the central disruption? (e.g., 'A young alchemist must find a mythical library before the inquisitors burn it down.')"
              )}
            </label>
            <textarea
              id="premiseField"
              rows={2}
              placeholder="What is this story about? (e.g. A young alchemist seeks the lost library...)"
              value={premise}
              onChange={(e) => setPremise(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary resize-none"
              required
            />
          </div>

          {/* Protagonist Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="protagonistNameField"
                className="text-xs font-bold uppercase text-brand-text-secondary flex items-center"
              >
                Protagonist Name
                {renderHelpIcon(
                  'protagonistName',
                  'The name of your main character. This name will be dynamically substituted into your quest templates and milestones.'
                )}
              </label>
              <input
                id="protagonistNameField"
                type="text"
                placeholder="Name"
                value={protagonistName}
                onChange={(e) => setProtagonistName(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="protagonistDescField"
                className="text-xs font-bold uppercase text-brand-text-secondary flex items-center"
              >
                One-line Character Description
                {renderHelpIcon(
                  'protagonistDesc',
                  "Who is this person at the start of the adventure? What is their role or defining trait? (e.g., 'A disgraced sky captain who fears heights' or 'An orphan with a mysterious tattoo.')"
                )}
              </label>
              <input
                id="protagonistDescField"
                type="text"
                placeholder="e.g. A disgraced ship captain"
                value={protagonistDesc}
                onChange={(e) => setProtagonistDesc(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
                required
              />
            </div>
          </div>

          {/* Antagonist */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="antagonistField"
              className="text-xs font-bold uppercase text-brand-text-secondary flex items-center"
            >
              Antagonizing Force / Antagonist
              {renderHelpIcon(
                'antagonist',
                "The main obstacle, person, or group opposing your protagonist. It doesn't have to be a person — it can be a concept, force of nature, or an internal struggle. (e.g., 'The Dark Lord', 'The encroaching winter storm', 'Self-doubt and grief.')"
              )}
            </label>
            <input
              id="antagonistField"
              type="text"
              placeholder="What opposes your character? (e.g. Lord Voldemort, The encroaching frost, Grief)"
              value={antagonist}
              onChange={(e) => setAntagonist(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm text-brand-text-primary focus:outline-none focus:border-brand-primary"
              required
            />
          </div>
        </div>
      </div>
    )
  }

  // Map Choice helper
  const renderStep4Map = (): React.JSX.Element => {
    return (
      <div>
        <h2 className="text-2xl font-serif font-bold text-brand-text-primary mb-2 text-center">
          Choose Your Mapping Mode
        </h2>
        <p className="text-brand-text-secondary text-sm mb-8 text-center max-w-md mx-auto">
          This controls how milestones are displayed in your Quest Log.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Map */}
          <div
            onClick={() => setMapMode('full-map')}
            className={`p-6 border rounded-xl cursor-pointer transition duration-150 flex flex-col items-center text-center ${
              mapMode === 'full-map'
                ? 'border-brand-primary bg-blue-50/20 text-brand-primary'
                : 'border-stone-200 hover:border-stone-300 text-stone-700 bg-white'
            }`}
          >
            <span className="text-5xl mb-4">🗺️</span>
            <h3 className="font-serif font-bold text-lg mb-2">Full Map</h3>
            <p className="text-brand-text-secondary text-xs leading-relaxed max-w-[200px]">
              See your entire quest list from day one. You can preview coaching notes for future
              beats at any time.
            </p>
          </div>

          {/* Fog of War */}
          <div
            onClick={() => setMapMode('fog-of-war')}
            className={`p-6 border rounded-xl cursor-pointer transition duration-150 flex flex-col items-center text-center ${
              mapMode === 'fog-of-war'
                ? 'border-brand-primary bg-blue-50/20 text-brand-primary'
                : 'border-stone-200 hover:border-stone-300 text-stone-700 bg-white'
            }`}
          >
            <span className="text-5xl mb-4">🌫️</span>
            <h3 className="font-serif font-bold text-lg mb-2">Fog of War</h3>
            <p className="text-brand-text-secondary text-xs leading-relaxed max-w-[200px]">
              Embrace the unknown. Future milestones are hidden from your sidebar until you complete
              your current quest.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const isFormValid = (): boolean => {
    if (step === 1) return !!genre
    if (step === 2) return !!framework
    if (step === 3) {
      return (
        !!premise.trim() &&
        !!protagonistName.trim() &&
        !!protagonistDesc.trim() &&
        !!antagonist.trim()
      )
    }
    return !!mapMode
  }

  return (
    <div className="min-h-screen bg-brand-bg px-6 py-10 select-none flex flex-col justify-center">
      <div className="max-w-xl mx-auto w-full bg-white border border-stone-200 rounded-xl shadow-sm p-8">
        {/* Progress Dots */}
        <div className="flex justify-center items-center gap-1.5 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step
                  ? 'w-6 bg-brand-primary'
                  : i < step
                    ? 'w-2 bg-blue-300'
                    : 'w-2 bg-stone-200'
              }`}
            />
          ))}
        </div>

        {/* Wizard Step Render */}
        <div className="min-h-96">
          {step === 1 && renderStep1Genre()}
          {step === 2 && renderStep2Framework()}
          {step === 3 && renderStep3Fields()}
          {step === 4 && renderStep4Map()}
        </div>

        {/* Navigation Actions */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-stone-100">
          <button
            onClick={handleBack}
            className="text-stone-500 hover:text-stone-700 font-semibold text-sm transition duration-150 cursor-pointer"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>

          <button
            onClick={step === 4 ? handleSubmit : handleNext}
            disabled={!isFormValid()}
            className="bg-brand-primary hover:bg-blue-700 disabled:opacity-50 text-white font-medium text-sm py-2.5 px-6 rounded-lg transition duration-150 shadow-sm cursor-pointer"
          >
            {step === 2 && framework === 'custom'
              ? 'Customize Beats ▸'
              : step === 4
                ? 'Create Quest'
                : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}
