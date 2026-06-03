import { Framework, FrameworkId } from '../../types'
import { saveTheCat } from './save-the-cat'
import { herosJourney } from './heros-journey'
import { mckee } from './mckee'
import { classicThreeAct } from './classic-three-act'
import { fichteanCurve } from './fichtean-curve'
import { storyCircle } from './story-circle'

export const frameworks: Record<FrameworkId, Framework | null> = {
  'save-the-cat': saveTheCat,
  'heros-journey': herosJourney,
  mckee: mckee,
  'three-act': classicThreeAct,
  'fichtean-curve': fichteanCurve,
  'story-circle': storyCircle,
  custom: null
}

export const frameworkList: Framework[] = [
  saveTheCat,
  herosJourney,
  mckee,
  classicThreeAct,
  fichteanCurve,
  storyCircle
]
