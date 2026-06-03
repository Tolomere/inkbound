import { create } from 'zustand'
import { Reward } from '../types'

interface UIStore {
  checkInOpen: boolean
  codexOpen: boolean
  rewardOpen: boolean
  celebrationOpen: boolean
  reEntryOpen: boolean
  welcomeDismissed: boolean
  welcomeOpen: boolean
  activeReward: Reward | null

  openCheckIn: () => void
  closeCheckIn: () => void
  openCodex: () => void
  closeCodex: () => void
  showReward: (reward: Reward) => void
  dismissReward: () => void
  triggerCelebration: () => void
  dismissCelebration: () => void
  triggerReEntry: () => void
  dismissReEntry: () => void
  dismissWelcome: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  checkInOpen: false,
  codexOpen: false,
  rewardOpen: false,
  celebrationOpen: false,
  reEntryOpen: false,
  welcomeDismissed: false,
  welcomeOpen: true,
  activeReward: null,

  openCheckIn: () => set({ checkInOpen: true }),
  closeCheckIn: () => set({ checkInOpen: false }),
  openCodex: () => set({ codexOpen: true }),
  closeCodex: () => set({ codexOpen: false }),

  showReward: (reward: Reward) =>
    set({
      rewardOpen: true,
      activeReward: reward
    }),
  dismissReward: () =>
    set({
      rewardOpen: false,
      activeReward: null
    }),

  triggerCelebration: () => set({ celebrationOpen: true }),
  dismissCelebration: () => set({ celebrationOpen: false }),

  triggerReEntry: () => set({ reEntryOpen: true }),
  dismissReEntry: () => set({ reEntryOpen: false }),
  dismissWelcome: () => set({ welcomeDismissed: true, welcomeOpen: false })
}))
