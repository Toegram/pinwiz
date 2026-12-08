// Lower-playfield geometry for the flipper rig. Units are SVG px in a 300 x 270 box.
// Measured from the Stern JP Pro manual's lower-playfield drawing (switch map, 520-8405-00):
//   x' = 150 + (x - 782) * 0.17,  y' = 80 + y * 0.17   (manual px -> rig units)
// so the ball (1 1/16") is ~15 units, the flippers ~42 units long, and the tip gap ~2 balls.
// Everything is drawn for the left side and mirrored for the right (x -> 300 - x).
export type Pt = [number, number]
export type Side = 'L' | 'R' | 'U'   // U = upper flipper (right side, same button as R on JP)
export type FState = 'up' | 'down'

export const W = 300, H = 270, BALL_R = 7
export const PIVOT: Pt = [99.5, 190.5]
export const FLIP_LEN = 42, BASE_R = 6, TIP_R = 3
export const ANGLE: Record<FState, number> = { down: 34, up: -20 }

export const mirror = ([x, y]: Pt): Pt => [W - x, y]
/** Upper flipper pivot: right side above the slingshot, pointing left like a right flipper. Only drawn when a script uses it. */
export const UPPER_PIVOT: Pt = [262, 60]
const rad = (d: number) => (d * Math.PI) / 180

/** Ball centre resting on top of a flipper, t = 0 at the pivot, 1 at the tip. */
export function onFlip(side: Side, state: FState | number, t: number): Pt {
  const a = rad(typeof state === 'number' ? state : ANGLE[state])
  const px = PIVOT[0] + FLIP_LEN * t * Math.cos(a), py = PIVOT[1] + FLIP_LEN * t * Math.sin(a)
  const off = BALL_R + BASE_R + (TIP_R - BASE_R) * t
  const p: Pt = [px + Math.sin(a) * off, py - Math.cos(a) * off]
  if (side === 'U') return [UPPER_PIVOT[0] - (p[0] - PIVOT[0]), UPPER_PIVOT[1] + (p[1] - PIVOT[1])]
  return side === 'L' ? p : mirror(p)
}

export const cradle = (side: Side) => onFlip(side, 'up', 0.25)

/** Static playfield parts, left side; the rig mirrors them.
 *  The inlane is one constant width (18.5 units, a ball plus a little): straight down beside the
 *  slingshot, then along the diagonal guide, whose bottom end meets the flipper pivot. */
export const parts = {
  outerWall: 'M19 14 L19 181',
  divider: 'M43.5 96 L43.5 148 L98.7 183.7',   // outlane/inlane divider, then the inlane guide
  dividerPost: [43.5, 96] as Pt,
  sling: 'M62 104 L62 138 L94 158.7 Z',        // bottom edge runs parallel to the inlane guide
  slingFace: 'M62 104 L94 158.7',
  apron: 'M19 181 L121 241 L121 270 L19 270 Z',
}

/** Ball path down the middle of the left inlane onto the flipper base. */
export const INLANE: Pt[] = [[52.75, 84], [52.75, 143], [101, 176.5]]
export const INLANE_END: Pt = INLANE[INLANE.length - 1]
