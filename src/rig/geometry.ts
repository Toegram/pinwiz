// Lower-playfield geometry for the flipper rig. Units are SVG px in a 300 x 270 box.
// Everything is drawn for the left side and mirrored for the right (x -> 300 - x).
export type Pt = [number, number]
export type Side = 'L' | 'R'
export type FState = 'up' | 'down'

export const W = 300, H = 270, BALL_R = 7
export const PIVOT: Pt = [92, 212]
export const FLIP_LEN = 58, BASE_R = 9, TIP_R = 4
export const ANGLE: Record<FState, number> = { down: 30, up: -22 }

export const mirror = ([x, y]: Pt): Pt => [W - x, y]
const rad = (d: number) => (d * Math.PI) / 180

/** Ball centre resting on top of a flipper, t = 0 at the pivot, 1 at the tip. */
export function onFlip(side: Side, state: FState | number, t: number): Pt {
  const a = rad(typeof state === 'number' ? state : ANGLE[state])
  const px = PIVOT[0] + FLIP_LEN * t * Math.cos(a), py = PIVOT[1] + FLIP_LEN * t * Math.sin(a)
  const off = BALL_R + BASE_R + (TIP_R - BASE_R) * t
  const p: Pt = [px + Math.sin(a) * off, py - Math.cos(a) * off]
  return side === 'L' ? p : mirror(p)
}

export const cradle = (side: Side) => onFlip(side, 'up', 0.22)

/** Static playfield parts, left side; the rig mirrors them.
 *  Modelled on the JP Pro: slingshots sit about one flipper-length above the flippers,
 *  and the inlane is a long diagonal guide that feeds the flipper pivot. */
export const parts = {
  outerWall: 'M18 14 L18 262',
  divider: 'M44 100 L44 146 L86 207',       // outlane/inlane divider, then the diagonal inlane guide
  dividerPost: [44, 100] as Pt,
  sling: 'M68 92 L68 140 L96 160 Z',
  slingFace: 'M68 92 L96 160',
}

/** Ball path down the left inlane, riding the diagonal guide onto the flipper base. */
export const INLANE: Pt[] = [[56, 96], [56, 140], [62, 156], [68, 165], [84, 190]]
export const INLANE_END: Pt = INLANE[INLANE.length - 1]
