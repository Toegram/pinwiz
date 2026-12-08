// Animation scripts for the flipper rig. Each step has a ball path and flipper moves.
// A path point may carry a third number: the moment (0-1) in the step it is reached.
import { cradle, mirror, onFlip, type FState, type Pt, type Side } from './geometry'

export type PathPt = Pt | [number, number, number]
export type Flip = { at: number; side: Side; to: FState }
export type RigStep = {
  key: string
  ms: number
  path: PathPt[]
  flips?: Flip[]
  shake?: { at: number; dx: number; dy: number }
  ghost?: Pt[]          // dashed red line: where the ball would have gone
  label?: string        // short caption drawn on the rig
}
export type RigScript = { start: Record<Side, FState>; steps: RigStep[] }

const L = 'L', R = 'R'
const inlaneL: Pt[] = [[57, 96], [57, 150], [60, 172], [74, 188]]

export const scripts: Record<string, RigScript> = {
  cradle: {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 1000, path: inlaneL },
      { key: 'raise', ms: 1200, flips: [{ at: 0, side: L, to: 'up' }],
        path: [[74, 188], [...onFlip(L, 'up', 0.5), 0.45], [...cradle(L), 1]] },
      { key: 'hold', ms: 700, path: [cradle(L)], label: 'cradled' },
    ],
  },
  'post-pass': {
    start: { L: 'up', R: 'down' },
    steps: [
      { key: 'hold', ms: 700, path: [cradle(L)] },
      { key: 'release', ms: 1100, flips: [{ at: 0, side: L, to: 'down' }],
        path: [cradle(L), [...onFlip(L, 'down', 0.24), 0.1], [...onFlip(L, 'down', 0.78), 1]] },
      { key: 'flip', ms: 800, flips: [{ at: 0, side: L, to: 'up' }, { at: 0.12, side: L, to: 'down' }],
        path: [onFlip(L, 'down', 0.8), [160, 176, 0.55], [201, 164, 1]], label: 'short tap' },
      { key: 'catch', ms: 1100, flips: [{ at: 0.3, side: R, to: 'up' }],
        path: [[201, 164], [190, 172, 0.25], [...onFlip(R, 'up', 0.5), 0.6], [...cradle(R), 1]] },
    ],
  },
  'drop-catch': {
    start: { L: 'up', R: 'down' },
    steps: [
      { key: 'ready', ms: 550, path: [[124, 30], onFlip(L, 'up', 0.62)] },
      { key: 'drop', ms: 800, flips: [{ at: 0, side: L, to: 'down' }],
        path: [onFlip(L, 'up', 0.62), [...onFlip(L, 'down', 0.6), 0.35], [...onFlip(L, 'down', 0.66), 1]], label: 'drop!' },
      { key: 'catch', ms: 1100, flips: [{ at: 0.05, side: L, to: 'up' }],
        path: [onFlip(L, 'down', 0.66), [...onFlip(L, 'up', 0.66), 0.1], [...cradle(L), 1]] },
    ],
  },
  'dead-bounce': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 700, path: [[176, 30], onFlip(R, 'down', 0.85)] },
      { key: 'bounce', ms: 900, path: [onFlip(R, 'down', 0.85), [150, 168], [120, 180], onFlip(L, 'down', 0.62)], label: 'hands off' },
      { key: 'catch', ms: 1000, flips: [{ at: 0, side: L, to: 'up' }],
        path: [onFlip(L, 'down', 0.62), [...onFlip(L, 'up', 0.62), 0.1], [...cradle(L), 1]] },
    ],
  },
  'tap-pass': {
    start: { L: 'down', R: 'up' },
    steps: [
      { key: 'hold', ms: 700, path: [cradle(R)] },
      { key: 'tap', ms: 700, flips: [{ at: 0, side: R, to: 'down' }, { at: 0.18, side: R, to: 'up' }, { at: 0.4, side: R, to: 'down' }],
        path: [cradle(R), [...onFlip(R, 'down', 0.3), 0.2], [...onFlip(R, 'down', 0.45), 0.35], [174, 196, 1]], label: 'quick tap' },
      { key: 'roll', ms: 800, path: [[174, 196], [150, 200], onFlip(L, 'down', 0.6)] },
      { key: 'catch', ms: 1000, flips: [{ at: 0, side: L, to: 'up' }],
        path: [onFlip(L, 'down', 0.6), [...onFlip(L, 'up', 0.6), 0.1], [...cradle(L), 1]] },
    ],
  },
  'live-catch': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 500, path: inlaneL },
      { key: 'flip', ms: 550, flips: [{ at: 0, side: L, to: 'up' }],
        path: [[74, 188], [...onFlip(L, 'up', 0.12), 0.3], [...onFlip(L, 'up', 0.34), 1]], label: 'flip at the base' },
      { key: 'settle', ms: 800, path: [onFlip(L, 'up', 0.34), cradle(L)] },
    ],
  },
  aiming: {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'early', ms: 1500, flips: [{ at: 0.3, side: L, to: 'up' }, { at: 0.85, side: L, to: 'down' }],
        path: [onFlip(L, 'down', 0.08), [...onFlip(L, 'down', 0.28), 0.3], [205, 95, 0.62], [262, 10, 1]], label: 'early flip' },
      { key: 'late', ms: 1500, flips: [{ at: 0.5, side: L, to: 'up' }, { at: 0.9, side: L, to: 'down' }],
        path: [onFlip(L, 'down', 0.08), [...onFlip(L, 'down', 0.82), 0.5], [104, 90, 0.78], [80, 10, 1]], label: 'late flip' },
    ],
  },
  'nudge-forward': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 700, path: [[186, 30], onFlip(R, 'down', 0.92)], ghost: [onFlip(R, 'down', 0.92), [152, 262]] },
      { key: 'nudge', ms: 900, shake: { at: 0, dx: 0, dy: -7 }, ghost: [onFlip(R, 'down', 0.92), [152, 262]],
        path: [onFlip(R, 'down', 0.92), [150, 160], [122, 176], onFlip(L, 'down', 0.62)], label: 'push forward' },
      { key: 'safe', ms: 1000, flips: [{ at: 0, side: L, to: 'up' }],
        path: [onFlip(L, 'down', 0.62), [...onFlip(L, 'up', 0.62), 0.1], [...cradle(L), 1]] },
    ],
  },
  'outlane-save': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 800, path: [[118, 52], [80, 74], [58, 84]], ghost: [[58, 84], [34, 90], [30, 120], [30, 262]] },
      { key: 'nudge', ms: 800, shake: { at: 0, dx: -9, dy: 0 }, ghost: [[58, 84], [34, 90], [30, 120], [30, 262]],
        path: [[58, 84], [57, 88, 0.2], [57, 112], [57, 140]], label: 'push left' },
      { key: 'safe', ms: 1500, flips: [{ at: 0.45, side: L, to: 'up' }],
        path: [[57, 140], [57, 150], [60, 172], [74, 188], [...onFlip(L, 'up', 0.4), 0.7], [...cradle(L), 1]] },
    ],
  },
}

export { mirror }
