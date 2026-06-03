import { create } from 'zustand'
import {
  Project,
  Milestone,
  StoryState,
  CheckInAnswers,
  Reward,
  Genre,
  FrameworkId
} from '../types'
import { frameworks } from '../data/frameworks'
import { generateAutoTitle } from '../utils/autoTitle'
import { substituteTemplate } from '../utils/templateEngine'
import { selectReward } from '../utils/rewards'
import { analyzeAnswersAndComputeUpdates } from '../utils/storyState'

interface ProjectSetup {
  title: string
  genre: Genre
  premise: string
  protagonist: { name: string; description: string }
  antagonizingForce: string
  framework: FrameworkId
  mapMode: 'full-map' | 'fog-of-war'
  customMilestones?: Omit<Milestone, 'status' | 'resolvedPrompt'>[]
}

interface ProjectEdits {
  title?: string
  premise?: string
  protagonist?: { name: string; description: string }
  antagonizingForce?: string
}

interface ProjectStoreState {
  projects: Project[]
  activeProjectId: string | null
  isHydrated: boolean

  hydrate: () => Promise<void>
  createProject: (setup: ProjectSetup) => Promise<Project>
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>
  editProject: (id: string, edits: ProjectEdits) => Promise<void>
  completeMilestone: (
    projectId: string,
    milestoneId: string,
    answers: CheckInAnswers,
    aiReward?: Omit<Reward, 'id' | 'milestoneId' | 'unlockedAt'>
  ) => Promise<Reward>
  addMilestone: (projectId: string, title: string, order: number) => Promise<void>
  renameMilestone: (projectId: string, milestoneId: string, title: string) => Promise<void>
  reorderMilestones: (projectId: string, newOrderIds: string[]) => Promise<void>
  archiveProject: (id: string) => Promise<void>
  restoreProject: (id: string) => Promise<void>
  setActiveProject: (id: string | null) => void
  updateStoryState: (projectId: string, updates: Partial<StoryState>) => Promise<void>
  saveClosingPrompt: (projectId: string, answer: string) => Promise<void>
  toggleRewardUsed: (projectId: string, rewardId: string) => Promise<void>
}

const initialStoryState = (): StoryState => ({
  protagonistTendency: 'unknown',
  activeChoiceCount: 0,
  reactiveChoiceCount: 0,
  gainsList: [],
  lossList: [],
  decisionsList: [],
  antagonistEvolution: [],
  structureShifts: [],
  uncertaintyFlags: [],
  thematicThreads: [],
  warmUpNotes: [],
  lastUpdatedAt: new Date().toISOString()
})

export const useProjectStore = create<ProjectStoreState>((set, get) => ({
  projects: [],
  activeProjectId: null,
  isHydrated: false,

  hydrate: async () => {
    try {
      const storedProjects = await window.electronStore.get('projects')
      if (storedProjects) {
        set({ projects: storedProjects as Project[], isHydrated: true })
      } else {
        await window.electronStore.set('projects', [])
        set({ projects: [], isHydrated: true })
      }
    } catch (err) {
      console.error('Failed to hydrate projectStore:', err)
      set({ isHydrated: true })
    }
  },

  createProject: async (setup) => {
    const isAutoTitle = !setup.title || !setup.title.trim()
    const title = isAutoTitle
      ? generateAutoTitle(setup.protagonist.name, setup.genre)
      : setup.title.trim()

    const uuid = `proj-${Math.random().toString(36).substring(2, 9)}`
    const now = new Date().toISOString()

    let milestoneInstances: Milestone[] = []

    if (setup.framework === 'custom' && setup.customMilestones) {
      milestoneInstances = setup.customMilestones.map((m, idx) => {
        const promptTemplate =
          m.promptTemplate ||
          "What needs to happen in this part of {protagonist}'s story? What does this moment cost or reveal?"
        const resolvedPrompt = substituteTemplate(promptTemplate, {
          protagonist: setup.protagonist.name,
          genre: setup.genre,
          antagonist: setup.antagonizingForce
        })

        return {
          id: m.id || `milestone-${Math.random().toString(36).substring(2, 9)}`,
          order: idx + 1,
          title: m.title,
          whatItIs: m.whatItIs || "A milestone you've defined for your story.",
          whyItMatters:
            m.whyItMatters || 'You know best why this moment matters. Use this space to write it.',
          promptTemplate,
          resolvedPrompt,
          status: idx === 0 || setup.mapMode === 'full-map' ? 'active' : 'locked',
          isCustom: m.isCustom ?? true,
          originalTemplateOrder: m.originalTemplateOrder
        }
      })
    } else {
      const frameworkDef = frameworks[setup.framework]
      if (frameworkDef) {
        milestoneInstances = frameworkDef.milestoneTemplates.map((t, idx) => {
          const resolvedPrompt = substituteTemplate(t.promptTemplate, {
            protagonist: setup.protagonist.name,
            genre: setup.genre,
            antagonist: setup.antagonizingForce
          })

          return {
            id: `milestone-${setup.framework}-${idx + 1}`,
            order: t.order,
            title: t.title,
            whatItIs: t.whatItIs,
            whyItMatters: t.whyItMatters,
            promptTemplate: t.promptTemplate,
            resolvedPrompt,
            status: idx === 0 || setup.mapMode === 'full-map' ? 'active' : 'locked',
            isCustom: false
          }
        })
      }
    }

    const newProject: Project = {
      id: uuid,
      title,
      titleIsAutoGenerated: isAutoTitle,
      genre: setup.genre,
      premise: setup.premise,
      protagonist: setup.protagonist,
      antagonizingForce: setup.antagonizingForce,
      framework: setup.framework,
      mapMode: setup.mapMode,
      milestones: milestoneInstances,
      storyState: initialStoryState(),
      status: 'active',
      createdAt: now,
      lastActiveAt: now
    }

    const updatedProjects = [...get().projects, newProject]
    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
    return newProject
  },

  updateProject: async (id, updates) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === id) {
        return { ...p, ...updates, lastActiveAt: new Date().toISOString() }
      }
      return p
    })
    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  editProject: async (id, edits) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === id) {
        const titleChanged = edits.title !== undefined && edits.title.trim() !== p.title
        const newTitle = edits.title !== undefined ? edits.title.trim() : p.title

        // Re-run template substitution on INCOMPLETE milestones
        const updatedMilestones = p.milestones.map((m) => {
          if (m.status !== 'complete') {
            const protagonistName = edits.protagonist?.name || p.protagonist.name
            const antForce = edits.antagonizingForce || p.antagonizingForce

            return {
              ...m,
              resolvedPrompt: substituteTemplate(m.promptTemplate, {
                protagonist: protagonistName,
                genre: p.genre,
                antagonist: antForce
              })
            }
          }
          return m
        })

        // Log StructureShift if title changed
        const structureShifts = [...p.storyState.structureShifts]
        if (titleChanged) {
          structureShifts.push({
            type: 'rename',
            milestoneId: '',
            description: `Project renamed from "${p.title}" to "${newTitle}"`,
            occurredAt: new Date().toISOString()
          })
        }

        return {
          ...p,
          title: newTitle,
          titleIsAutoGenerated: edits.title !== undefined ? false : p.titleIsAutoGenerated,
          premise: edits.premise !== undefined ? edits.premise : p.premise,
          protagonist: edits.protagonist !== undefined ? edits.protagonist : p.protagonist,
          antagonizingForce:
            edits.antagonizingForce !== undefined ? edits.antagonizingForce : p.antagonizingForce,
          milestones: updatedMilestones,
          storyState: {
            ...p.storyState,
            structureShifts
          },
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })

    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  completeMilestone: async (projectId, milestoneId, answers, aiReward) => {
    let selectedRewardInstance: Reward | null = null

    const updatedProjects = get().projects.map((p) => {
      if (p.id === projectId) {
        // Find and complete milestone
        const milestoneIndex = p.milestones.findIndex((m) => m.id === milestoneId)
        if (milestoneIndex === -1) return p

        const milestone = p.milestones[milestoneIndex]
        const now = new Date().toISOString()

        // 1. Select Reward
        let reward: Reward
        if (aiReward) {
          reward = {
            id: `reward-ai-${Math.random().toString(36).substring(2, 9)}`,
            ...aiReward,
            milestoneId,
            unlockedAt: now
          }
        } else {
          reward = selectReward(p, milestoneId)
        }
        selectedRewardInstance = reward

        // 2. Complete the milestone
        const completedMilestone: Milestone = {
          ...milestone,
          status: 'complete',
          completedAt: now,
          checkInAnswers: answers,
          rewardUnlocked: reward
        }

        const updatedMilestones = [...p.milestones]
        updatedMilestones[milestoneIndex] = completedMilestone

        // 3. Unlock Next Milestone
        if (p.mapMode === 'fog-of-war') {
          // Find next locked milestone
          const nextLockedIndex = updatedMilestones.findIndex(
            (m, idx) => idx > milestoneIndex && m.status === 'locked'
          )
          if (nextLockedIndex !== -1) {
            updatedMilestones[nextLockedIndex] = {
              ...updatedMilestones[nextLockedIndex],
              status: 'active'
            }
          }
        }

        // 4. Update StoryState
        const storyStateUpdates = analyzeAnswersAndComputeUpdates(
          answers,
          p.storyState,
          p.protagonist.name,
          p.antagonizingForce
        )

        const newStoryState = {
          ...p.storyState,
          ...storyStateUpdates
        }

        // 5. Check if all completed
        const allCompleted = updatedMilestones.every((m) => m.status === 'complete')
        const projectStatus = allCompleted ? 'completed' : p.status
        const completedAt = allCompleted ? now : p.completedAt

        return {
          ...p,
          milestones: updatedMilestones,
          storyState: newStoryState,
          status: projectStatus,
          completedAt,
          lastActiveAt: now
        }
      }
      return p
    })

    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)

    if (!selectedRewardInstance) {
      throw new Error('Failed to process milestone completion - reward selection error.')
    }

    return selectedRewardInstance
  },

  addMilestone: async (projectId, title, order) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === projectId) {
        const uuid = `milestone-custom-${Math.random().toString(36).substring(2, 9)}`
        const promptTemplate =
          "What needs to happen in this part of {protagonist}'s story? What does this moment cost or reveal?"
        const resolvedPrompt = substituteTemplate(promptTemplate, {
          protagonist: p.protagonist.name,
          genre: p.genre,
          antagonist: p.antagonizingForce
        })

        // Insert new milestone at index 'order - 1' and shift orders
        const newMilestone: Milestone = {
          id: uuid,
          order,
          title,
          whatItIs: "A milestone you've defined for your story.",
          whyItMatters: 'You know best why this moment matters. Use this space to write it.',
          promptTemplate,
          resolvedPrompt,
          status: p.mapMode === 'full-map' ? 'active' : 'locked',
          isCustom: true
        }

        const updatedMilestones = [...p.milestones]
        // Insert and recalculate orders
        updatedMilestones.splice(order - 1, 0, newMilestone)
        const reordered = updatedMilestones.map((m, idx) => ({
          ...m,
          order: idx + 1
        }))

        // Log StructureShift
        const structureShifts = [
          ...p.storyState.structureShifts,
          {
            type: 'add' as const,
            milestoneId: uuid,
            description: `Custom milestone "${title}" added at position ${order}`,
            occurredAt: new Date().toISOString()
          }
        ]

        return {
          ...p,
          milestones: reordered,
          storyState: {
            ...p.storyState,
            structureShifts
          },
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })

    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  renameMilestone: async (projectId, milestoneId, title) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === projectId) {
        const milestone = p.milestones.find((m) => m.id === milestoneId)
        if (!milestone) return p

        const updatedMilestones = p.milestones.map((m) => {
          if (m.id === milestoneId) {
            return { ...m, title, isCustom: true }
          }
          return m
        })

        // Log StructureShift
        const structureShifts = [
          ...p.storyState.structureShifts,
          {
            type: 'rename' as const,
            milestoneId,
            description: `Milestone "${milestone.title}" renamed to "${title}"`,
            occurredAt: new Date().toISOString()
          }
        ]

        return {
          ...p,
          milestones: updatedMilestones,
          storyState: {
            ...p.storyState,
            structureShifts
          },
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })

    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  reorderMilestones: async (projectId, newOrderIds) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === projectId) {
        // Re-map milestones to new order
        const reorderedMilestones: Milestone[] = []
        newOrderIds.forEach((id, idx) => {
          const m = p.milestones.find((mil) => mil.id === id)
          if (m) {
            reorderedMilestones.push({
              ...m,
              order: idx + 1,
              // Record original order if not already set and it is different
              originalTemplateOrder:
                m.originalTemplateOrder === undefined && m.order !== idx + 1 && !m.isCustom
                  ? m.order
                  : m.originalTemplateOrder
            })
          }
        })

        // Log StructureShift
        const structureShifts = [
          ...p.storyState.structureShifts,
          {
            type: 'reorder' as const,
            milestoneId: '',
            description: `Milestone sequence reordered`,
            occurredAt: new Date().toISOString()
          }
        ]

        return {
          ...p,
          milestones: reorderedMilestones,
          storyState: {
            ...p.storyState,
            structureShifts
          },
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })

    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  archiveProject: async (id) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === id) {
        return {
          ...p,
          status: 'archived' as const,
          archivedAt: new Date().toISOString(),
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })
    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  restoreProject: async (id) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === id) {
        const allCompleted = p.milestones.every((m) => m.status === 'complete')
        const nextStatus = allCompleted ? ('completed' as const) : ('active' as const)

        return {
          ...p,
          status: nextStatus,
          archivedAt: undefined,
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })
    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  setActiveProject: (id) => {
    set({ activeProjectId: id })
  },

  updateStoryState: async (projectId, updates) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === projectId) {
        return {
          ...p,
          storyState: {
            ...p.storyState,
            ...updates,
            lastUpdatedAt: new Date().toISOString()
          },
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })
    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  saveClosingPrompt: async (projectId, answer) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === projectId) {
        return {
          ...p,
          closingPromptAnswer: answer,
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })
    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  },

  toggleRewardUsed: async (projectId, rewardId) => {
    const updatedProjects = get().projects.map((p) => {
      if (p.id === projectId) {
        const updatedMilestones = p.milestones.map((m) => {
          if (m.rewardUnlocked && m.rewardUnlocked.id === rewardId) {
            const currentlyUsed = !!m.rewardUnlocked.used
            return {
              ...m,
              rewardUnlocked: {
                ...m.rewardUnlocked,
                used: !currentlyUsed,
                usedAt: !currentlyUsed ? new Date().toISOString() : undefined
              }
            }
          }
          return m
        })
        return {
          ...p,
          milestones: updatedMilestones,
          lastActiveAt: new Date().toISOString()
        }
      }
      return p
    })
    set({ projects: updatedProjects })
    await window.electronStore.set('projects', updatedProjects)
  }
}))
