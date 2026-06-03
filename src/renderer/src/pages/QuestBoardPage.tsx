import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '../../../store/projectStore'
import { useSettingsStore } from '../../../store/settingsStore'
import { useUIStore } from '../../../store/uiStore'
import { Project } from '../../../types'

export default function QuestBoardPage(): React.JSX.Element {
  const navigate = useNavigate()
  const { projects, setActiveProject, archiveProject, restoreProject } = useProjectStore()
  const { settings, dismissSoftCapWarning } = useSettingsStore()
  const { triggerReEntry } = useUIStore()

  const [isArchiveCollapsed, setIsArchiveCollapsed] = useState(true)
  const [activeKebabId, setActiveKebabId] = useState<string | null>(null)
  const [now] = useState(() => Date.now())

  // Close kebab menu when clicking outside
  useEffect(() => {
    const handleOutsideClick = (): void => setActiveKebabId(null)
    window.addEventListener('click', handleOutsideClick)
    return (): void => window.removeEventListener('click', handleOutsideClick)
  }, [])

  const getDormantThresholdMs = (): number | null => {
    if (settings.reEntryThresholdHours === null) return null
    return settings.reEntryThresholdHours * 3600000
  }

  const isDormant = (project: Project, nowVal: number): boolean => {
    if (project.status !== 'active') return false
    const thresholdMs = getDormantThresholdMs()
    if (thresholdMs === null) return false
    return nowVal - new Date(project.lastActiveAt).getTime() > thresholdMs
  }

  // Separation of projects
  const activeProjects = projects.filter((p) => p.status === 'active' && !isDormant(p, now))

  const dormantProjects = projects.filter((p) => p.status === 'active' && isDormant(p, now))

  const completedProjects = projects.filter((p) => p.status === 'completed')
  const archivedProjects = projects.filter((p) => p.status === 'archived')
  const activeAndDormantList = [...activeProjects, ...dormantProjects].sort(
    (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
  )

  const totalNonArchivedCount = projects.filter((p) => p.status !== 'archived').length
  const showSoftCapWarning = totalNonArchivedCount >= 50 && !settings.softCapWarningDismissed

  const handleOpenProject = (project: Project): void => {
    setActiveProject(project.id)

    // Check if re-entry is triggered
    if (isDormant(project, now)) {
      triggerReEntry()
    }
    navigate(`/project/${project.id}`)
  }

  const handleArchive = async (e: React.MouseEvent, project: Project): Promise<void> => {
    e.stopPropagation()
    const confirmed = window.confirm(
      `Archive "${project.title}"? It will be hidden from your Quest Board but you can restore it any time.`
    )
    if (confirmed) {
      await archiveProject(project.id)
    }
    setActiveKebabId(null)
  }

  const handleRestore = async (e: React.MouseEvent, project: Project): Promise<void> => {
    e.stopPropagation()
    await restoreProject(project.id)
  }

  const handleEdit = (e: React.MouseEvent, project: Project): void => {
    e.stopPropagation()
    navigate(`/project/${project.id}/edit`)
    setActiveKebabId(null)
  }

  const toggleKebab = (e: React.MouseEvent, id: string): void => {
    e.stopPropagation()
    setActiveKebabId(activeKebabId === id ? null : id)
  }

  const timeAgo = (dateStr: string, nowVal: number): string => {
    const diffMs = nowVal - new Date(dateStr).getTime()
    const mins = Math.floor(diffMs / 60000)
    const hours = Math.floor(mins / 60)
    const days = Math.floor(hours / 24)

    if (mins < 1) return 'Active just now'
    if (mins < 60) return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    return new Date(dateStr).toLocaleDateString()
  }

  // Card component helper
  const renderProjectCard = (project: Project): React.JSX.Element => {
    const completedBeats = project.milestones.filter((m) => m.status === 'complete').length
    const totalBeats = project.milestones.length
    const percent = totalBeats > 0 ? Math.round((completedBeats / totalBeats) * 100) : 0
    const currentMilestone =
      project.milestones.find((m) => m.status === 'active') ||
      project.milestones[project.milestones.length - 1]
    const dormant = isDormant(project, now)

    // Status Badge classes
    let statusLabel = 'Active'
    let badgeClass = 'bg-green-50 text-green-700 border-green-200'
    if (project.status === 'completed') {
      statusLabel = 'Completed'
      badgeClass = 'bg-blue-50 text-blue-700 border-blue-200'
    } else if (dormant) {
      statusLabel = 'Dormant'
      badgeClass = 'bg-amber-50 text-amber-800 border-amber-200' // Muted amber-brown
    }

    return (
      <div
        key={project.id}
        onClick={() => handleOpenProject(project)}
        className="group relative bg-white border border-stone-200 hover:border-brand-primary rounded-xl p-6 shadow-sm hover:shadow transition duration-150 cursor-pointer flex flex-col justify-between min-h-60"
      >
        {/* Kebab Action Trigger */}
        <div className="absolute top-5 right-5 z-20">
          <button
            onClick={(e) => toggleKebab(e, project.id)}
            className="p-1 hover:bg-stone-100 rounded text-stone-400 hover:text-stone-600 transition"
            aria-label="Story Options"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
              />
            </svg>
          </button>

          {/* Options Dropdown */}
          {activeKebabId === project.id && (
            <div className="absolute right-0 mt-1 w-36 bg-white border border-stone-200 rounded-lg shadow-md z-30 py-1 text-left">
              <button
                onClick={(e) => handleEdit(e, project)}
                className="w-full hover:bg-stone-50 text-stone-700 text-xs px-3 py-2 flex items-center gap-2 cursor-pointer"
              >
                📝 Edit Quest
              </button>
              <button
                onClick={(e) => handleArchive(e, project)}
                className="w-full hover:bg-red-50 text-red-700 text-xs px-3 py-2 flex items-center gap-2 border-t border-stone-100 cursor-pointer"
              >
                📦 Archive
              </button>
            </div>
          )}
        </div>

        {/* Card Content */}
        <div>
          {/* Header info */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span
              className={`text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 border rounded-full ${badgeClass}`}
            >
              {statusLabel}
            </span>
            <span className="text-[10px] bg-stone-100 text-stone-600 font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full">
              {project.genre}
            </span>
          </div>

          <h3 className="text-xl font-serif font-bold text-brand-text-primary group-hover:text-brand-primary transition duration-150 line-clamp-1 pr-6 mb-1">
            {project.title}
          </h3>
          <p className="text-brand-text-secondary text-xs font-medium mb-4">
            Framework:{' '}
            {project.framework === 'save-the-cat'
              ? 'Save the Cat'
              : project.framework === 'heros-journey'
                ? "Hero's Journey"
                : project.framework === 'mckee'
                  ? 'McKee Story'
                  : 'Custom'}
          </p>

          <p className="text-stone-500 text-xs italic line-clamp-2 mb-4 bg-stone-50 p-2 border-l-2 border-stone-200 rounded-r-md">
            &ldquo;{project.premise}&rdquo;
          </p>
        </div>

        {/* Progress & Metadata */}
        <div className="mt-4">
          <div className="flex justify-between items-center text-xs mb-1.5 font-semibold">
            <span className="text-brand-text-secondary">
              {project.status === 'completed'
                ? 'Quest Complete!'
                : `Quest: ${currentMilestone ? currentMilestone.title : 'Active beat'}`}
            </span>
            <span className="text-brand-primary">{percent}%</span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden mb-3">
            <div
              className={`h-full transition-all duration-300 ${
                project.status === 'completed' ? 'bg-green-600' : 'bg-brand-primary'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="text-[10px] text-brand-text-secondary text-right font-medium">
            Active {timeAgo(project.lastActiveAt, now)}
          </div>
        </div>
      </div>
    )
  }

  const hasStories = activeAndDormantList.length > 0 || completedProjects.length > 0

  return (
    <div className="min-h-screen bg-brand-bg select-none px-8 py-10">
      {/* Soft Cap Warning Banner */}
      {showSoftCapWarning && (
        <div className="max-w-6xl mx-auto bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl mb-6 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <p className="text-xs font-semibold">
              You have a lot of stories in your Quest Board. Consider archiving completed or dormant
              projects to keep things tidy.
            </p>
          </div>
          <button
            onClick={dismissSoftCapWarning}
            className="text-amber-500 hover:text-amber-700 font-bold text-lg px-2 cursor-pointer"
            aria-label="Dismiss warning"
          >
            ×
          </button>
        </div>
      )}

      {/* Workspace Wrapper */}
      <div className="max-w-6xl mx-auto">
        {/* Navbar */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-serif font-extrabold text-brand-text-primary tracking-tight">
              Quest Board
            </h1>
            <p className="text-brand-text-secondary text-sm">Draft your story beat by beat</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/settings')}
              className="p-2.5 bg-white border border-stone-200 text-stone-600 hover:text-brand-primary hover:border-brand-primary rounded-xl transition duration-150 cursor-pointer shadow-sm"
              title="Settings"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
            <button
              onClick={() => navigate('/new')}
              className="bg-brand-primary hover:bg-blue-700 text-white font-medium text-sm py-2.5 px-5 rounded-xl shadow-sm hover:shadow transition duration-150 cursor-pointer inline-flex items-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New Story
            </button>
          </div>
        </div>

        {/* Empty State */}
        {!hasStories ? (
          <div className="flex flex-col items-center justify-center bg-white border border-stone-200 rounded-xl shadow-sm p-12 text-center min-h-[450px]">
            {/* Ink bottle & Quill Icon */}
            <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center mb-6">
              <span className="text-4xl">✒️</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-brand-text-primary mb-3">
              Begin Your Adventure
            </h2>
            <p className="text-brand-text-secondary text-sm max-w-sm mb-8 leading-relaxed">
              Every great story starts somewhere. Begin your first quest and structure your
              narrative beat by beat.
            </p>
            <button
              onClick={() => navigate('/new')}
              className="bg-brand-primary hover:bg-blue-700 text-white font-medium text-sm py-3 px-6 rounded-xl transition duration-150 cursor-pointer shadow-sm"
            >
              Start a New Story
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Active & Dormant Grid */}
            {activeAndDormantList.length > 0 && (
              <div>
                <h2 className="text-xl font-serif font-extrabold text-brand-text-primary mb-5 flex items-center gap-2">
                  🗺️ Active Quests
                  <span className="text-xs bg-stone-100 text-stone-500 font-semibold px-2 py-0.5 rounded-full">
                    {activeAndDormantList.length}
                  </span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeAndDormantList.map(renderProjectCard)}
                </div>
              </div>
            )}

            {/* Completed Grid */}
            {completedProjects.length > 0 && (
              <div className="pt-4 border-t border-stone-100">
                <h2 className="text-xl font-serif font-extrabold text-brand-text-primary mb-5 flex items-center gap-2">
                  🏆 Completed Journeys
                  <span className="text-xs bg-stone-100 text-stone-500 font-semibold px-2 py-0.5 rounded-full">
                    {completedProjects.length}
                  </span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completedProjects.map(renderProjectCard)}
                </div>
              </div>
            )}

            {/* Archived Collapsed Drawer */}
            {archivedProjects.length > 0 && (
              <div className="pt-4 border-t border-stone-100">
                <button
                  onClick={() => setIsArchiveCollapsed(!isArchiveCollapsed)}
                  className="w-full flex items-center justify-between py-2 text-stone-500 hover:text-stone-700 font-bold text-sm cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-serif text-base">
                    📦 Archived Stories ({archivedProjects.length})
                  </span>
                  <span>{isArchiveCollapsed ? '▸' : '▾'}</span>
                </button>

                {!isArchiveCollapsed && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-5 bg-stone-50/50 p-6 rounded-xl border border-stone-200/50">
                    {archivedProjects.map((p) => {
                      const completedBeats = p.milestones.filter(
                        (m) => m.status === 'complete'
                      ).length
                      const totalBeats = p.milestones.length
                      const percent =
                        totalBeats > 0 ? Math.round((completedBeats / totalBeats) * 100) : 0

                      return (
                        <div
                          key={p.id}
                          className="bg-white border border-stone-200 rounded-lg p-5 flex flex-col justify-between min-h-48 opacity-75 shadow-sm"
                        >
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[9px] bg-stone-200 text-stone-600 font-semibold px-2 py-0.5 rounded-full">
                                {p.genre}
                              </span>
                              <button
                                onClick={(e) => handleRestore(e, p)}
                                className="text-[10px] text-brand-primary hover:text-blue-700 hover:underline font-semibold cursor-pointer"
                              >
                                Restore
                              </button>
                            </div>
                            <h4 className="text-lg font-serif font-bold text-brand-text-primary line-clamp-1">
                              {p.title}
                            </h4>
                            <p className="text-stone-400 text-xs italic line-clamp-2 mt-1">
                              &ldquo;{p.premise}&rdquo;
                            </p>
                          </div>

                          <div className="mt-4">
                            <div className="flex justify-between items-center text-[10px] mb-1 font-semibold text-stone-500">
                              <span>Archived {timeAgo(p.archivedAt || p.lastActiveAt, now)}</span>
                              <span>{percent}%</span>
                            </div>
                            <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-stone-400 h-full"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
