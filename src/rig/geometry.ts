// Lower-playfield geometry for the flipper rig. Units are SVG px in a 300 x 270 box.
// Everything is drawn for the left side and mirrored for the right (x -> 300 - x).
export type Pt = [number, number]
export type Side = 'L' | 'R'
export type FState = 'up' | 'down'

export const W = 300, H = 270, BALL_R = 7
export const PIVOT: Pt = [88, 200]
export const FLIP_LEN = 56, BASE_R = 9, TIP_R = 4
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

/** Static playfield parts, left side; the rig mirrors them. */
export const parts = {
  outerWall: 'M18 14 L18 262',
  divider: 'M46 95 L46 168 Q48 176 58 183 L84 197',
  dividerPost: [46, 95] as Pt,
  sling: 'M68 112 L68 158 L95 178 Z',
  slingFace: 'M68 112 L95 178',
}
