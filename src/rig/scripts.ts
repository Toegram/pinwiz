// Animation scripts for the flipper rig. Each step has a ball path and flipper moves.
// A path point may carry a third number: the moment (0-1) in the step it is reached.
import { INLANE, INLANE_END, cradle, mirror, onFlip, type FState, type Pt, type Side } from './geometry'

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
export type RigScript = { start: Partial<Record<Side, FState>>; upper?: boolean; steps: RigStep[] }

const L = 'L', R = 'R', U = 'U'

export const scripts: Record<string, RigScript> = {
  cradle: {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 1000, path: INLANE },
      { key: 'raise', ms: 1200, flips: [{ at: 0, side: L, to: 'up' }],
        path: [INLANE_END, [...onFlip(L, 'up', 0.5), 0.45], [...cradle(L), 1]] },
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
        path: [onFlip(L, 'down', 0.8), [160, 190, 0.55], [198, 166, 1]], label: 'short tap' },
      { key: 'catch', ms: 1100, flips: [{ at: 0.3, side: R, to: 'up' }],
        path: [[198, 166], [194, 172, 0.25], [...onFlip(R, 'up', 0.5), 0.6], [...cradle(R), 1]] },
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
        path: [cradle(R), [...onFlip(R, 'down', 0.3), 0.2], [...onFlip(R, 'down', 0.45), 0.35], [166, 199, 1]], label: 'quick tap' },
      { key: 'roll', ms: 800, path: [[166, 199], [150, 197], onFlip(L, 'down', 0.6)] },
      { key: 'catch', ms: 1000, flips: [{ at: 0, side: L, to: 'up' }],
        path: [onFlip(L, 'down', 0.6), [...onFlip(L, 'up', 0.6), 0.1], [...cradle(L), 1]] },
    ],
  },
  'live-catch': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 500, path: INLANE },
      { key: 'flip', ms: 550, flips: [{ at: 0, side: L, to: 'up' }],
        path: [INLANE_END, [...onFlip(L, 'up', 0.12), 0.3], [...onFlip(L, 'up', 0.34), 1]], label: 'flip at the base' },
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
  'staged-flipping': {
    start: { L: 'down', R: 'down', U: 'down' },
    upper: true,
    steps: [
      { key: 'half', ms: 1500, label: 'half press', flips: [{ at: 0.3, side: R, to: 'up' }, { at: 0.8, side: R, to: 'down' }],
        path: [onFlip(R, 'down', 0.1), [...onFlip(R, 'down', 0.4), 0.3], [130, 100, 0.62], [96, 14, 1]] },
      { key: 'full', ms: 1600, label: 'full press', flips: [{ at: 0.05, side: R, to: 'up' }, { at: 0.05, side: U, to: 'up' }],
        path: [[176, 14], [...onFlip(U, 'up', 0.75), 0.55], [...cradle(U), 1]] },
      { key: 'hold', ms: 900, label: 'keep holding', path: [cradle(U)] },
    ],
  },
  'stdm-side': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'read', ms: 900, label: 'down the middle', path: [[150, 40], [150, 118]], ghost: [[150, 118], [150, 262]] },
      { key: 'nudge', ms: 900, label: 'push right', shake: { at: 0, dx: 8, dy: 0 }, ghost: [[150, 118], [150, 262]],
        path: [[150, 118], [146, 140, 0.3], [138, 170, 1]] },
      { key: 'catch', ms: 1300, flips: [{ at: 0.1, side: L, to: 'up' }],
        path: [[138, 170], [...onFlip(L, 'up', 0.72), 0.3], [...cradle(L), 1]] },
    ],
  },
  'slap-save': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'post', ms: 800, path: [[78, 30], [42, 78], [37, 86]], ghost: [[37, 86], [31, 100], [31, 176]] },
      { key: 'slap', ms: 700, label: 'slap!', shake: { at: 0, dx: -11, dy: 0 }, ghost: [[37, 86], [31, 100], [31, 176]],
        path: [[37, 86], [47, 83, 0.2], [53, 93, 0.45], [52.75, 120, 1]] },
      { key: 'safe', ms: 1300, flips: [{ at: 0.45, side: L, to: 'up' }],
        path: [[52.75, 120], [52.75, 143], INLANE_END, [...onFlip(L, 'up', 0.4), 0.7], [...cradle(L), 1]] },
    ],
  },
  'death-save': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'drain', ms: 1400, label: 'raise left flipper', flips: [{ at: 0.6, side: L, to: 'up' }],
        path: [[31, 96], [31, 160], [34, 182], [60, 197], [95, 218], [112, 228]],
        ghost: [[112, 228], [124, 236], [140, 262]] },
      { key: 'bang', ms: 900, label: 'hard push left', shake: { at: 0, dx: -10, dy: -3 }, ghost: [[112, 228], [124, 236], [140, 262]],
        path: [[112, 228], [136, 214, 0.35], [156, 205, 0.65], onFlip(R, 'down', 0.55)] },
      { key: 'flip', ms: 1100, flips: [{ at: 0, side: L, to: 'down' }, { at: 0.05, side: R, to: 'up' }, { at: 0.6, side: R, to: 'down' }],
        path: [onFlip(R, 'down', 0.55), [...onFlip(R, 'up', 0.55), 0.08], [150, 120, 0.5], [118, 20, 1]] },
    ],
  },
  'lower-tour': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'flippers', ms: 1200, label: 'flippers', flips: [{ at: 0.1, side: L, to: 'up' }, { at: 0.1, side: R, to: 'up' }, { at: 0.6, side: L, to: 'down' }, { at: 0.6, side: R, to: 'down' }],
        path: [[150, 150]] },
      { key: 'inlanes', ms: 1300, label: 'inlane', path: INLANE },
      { key: 'outlanes', ms: 1100, label: 'outlane', path: [[31, 90], [31, 176]] },
      { key: 'slings', ms: 1100, label: 'slingshot', path: [[150, 40], [84, 128, 0.5], [150, 92, 1]] },
      { key: 'drain', ms: 1100, label: 'drain', path: [[150, 150], [150, 262]] },
    ],
  },
  'nudge-forward': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 700, path: [[186, 30], onFlip(R, 'down', 0.92)], ghost: [onFlip(R, 'down', 0.92), [150, 262]] },
      { key: 'nudge', ms: 900, shake: { at: 0, dx: 0, dy: -7 }, ghost: [onFlip(R, 'down', 0.92), [150, 262]],
        path: [onFlip(R, 'down', 0.92), [150, 160], [122, 176], onFlip(L, 'down', 0.62)], label: 'push forward' },
      { key: 'safe', ms: 1000, flips: [{ at: 0, side: L, to: 'up' }],
        path: [onFlip(L, 'down', 0.62), [...onFlip(L, 'up', 0.62), 0.1], [...cradle(L), 1]] },
    ],
  },
  'outlane-save': {
    start: { L: 'down', R: 'down' },
    steps: [
      { key: 'incoming', ms: 800, path: [[118, 52], [80, 74], [56, 84]], ghost: [[56, 84], [31, 92], [31, 120], [31, 176]] },
      { key: 'nudge', ms: 800, shake: { at: 0, dx: -9, dy: 0 }, ghost: [[56, 84], [31, 92], [31, 120], [31, 176]],
        path: [[56, 84], [53, 88, 0.2], [52.75, 112], [52.75, 140]], label: 'push left' },
      { key: 'safe', ms: 1500, flips: [{ at: 0.45, side: L, to: 'up' }],
        path: [[52.75, 140], [52.75, 143], INLANE_END, [...onFlip(L, 'up', 0.4), 0.7], [...cradle(L), 1]] },
    ],
  },
}

export { mirror }
