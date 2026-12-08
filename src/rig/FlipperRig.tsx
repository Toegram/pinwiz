import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ANGLE, BALL_R, BASE_R, FLIP_LEN, H, PIVOT, TIP_R, UPPER_PIVOT, W, parts, type FState, type Pt, type Side } from './geometry'
import { scripts, type PathPt, type RigScript, type RigStep } from './scripts'

const FLIP_MS = 70

function pathAt(path: PathPt[], f: number): Pt {
  if (path.length === 1) return [path[0][0], path[0][1]]
  // time stamps: given ones are kept, missing ones are spread by distance between known stamps
  const n = path.length
  const ts: (number | undefined)[] = path.map((p, i) => (p.length === 3 ? p[2] : i === 0 ? 0 : i === n - 1 ? 1 : undefined))
  const d = [0]
  for (let i = 1; i < n; i++) d[i] = d[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])
  let a = 0
  for (let b = 1; b < n; b++) {
    if (ts[b] === undefined) continue
    for (let k = a + 1; k < b; k++) ts[k] = ts[a]! + ((ts[b]! - ts[a]!) * (d[k] - d[a])) / (d[b] - d[a] || 1)
    a = b
  }
  for (let i = 1; i < n; i++) {
    if (f <= ts[i]! || i === n - 1) {
      const span = ts[i]! - ts[i - 1]! || 1
      const u = Math.min(1, Math.max(0, (f - ts[i - 1]!) / span))
      return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * u, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * u]
    }
  }
  return [path[n - 1][0], path[n - 1][1]]
}

function statesBefore(script: RigScript, idx: number): Record<Side, FState> {
  const s: Record<Side, FState> = { L: 'down', R: 'down', U: 'down', ...script.start }
  for (let i = 0; i < idx; i++) for (const fl of script.steps[i].flips ?? []) s[fl.side] = fl.to
  return s
}

function angleAt(step: RigStep, side: Side, start: FState, ms: number): number {
  let from = ANGLE[start], cur = ANGLE[start]
  for (const fl of (step.flips ?? []).filter(f => f.side === side)) {
    const t0 = fl.at * step.ms
    if (ms < t0) break
    const u = Math.min(1, (ms - t0) / FLIP_MS)
    from = cur
    cur = from + (ANGLE[fl.to] - from) * u
  }
  return cur
}

function shakeAt(step: RigStep, ms: number): Pt {
  if (!step.shake) return [0, 0]
  const t = ms - step.shake.at * step.ms
  if (t < 0) return [0, 0]
  const env = t < 60 ? t / 60 : Math.max(0, 1 - (t - 60) / 260)
  return [step.shake.dx * env, step.shake.dy * env]
}

type Frame = { ball: Pt; aL: number; aR: number; aU: number; shake: Pt; trail: Pt[] }

export function FlipperRig({ script: id, steps, active, onStep, render }: { script: string; steps: { key: string; text: string }[]; active: number; onStep: (i: number) => void; render: (t: string) => ReactNode }) {
  const script = scripts[id]
  const [playing, setPlaying] = useState(false)
  const [slow, setSlow] = useState(false)
  const [frame, setFrame] = useState<Frame | null>(null)
  const raf = useRef(0)
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  const frameFor = useCallback((idx: number, ms: number): Frame => {
    const st = script.steps[idx]
    const start = statesBefore(script, idx)
    const f = Math.min(1, ms / st.ms)
    const trail: Pt[] = []
    for (let k = 0; k <= 24; k++) trail.push(pathAt(st.path, (f * k) / 24))
    return { ball: pathAt(st.path, f), aL: angleAt(st, 'L', start.L, ms), aR: angleAt(st, 'R', start.R, ms), aU: angleAt(st, 'U', start.U, ms), shake: shakeAt(st, ms), trail }
  }, [script])

  const run = useCallback((from: number, all: boolean) => {
    cancelAnimationFrame(raf.current)
    let idx = from, t0 = performance.now()
    onStep(idx)
    if (reduced) { setFrame(frameFor(idx, script.steps[idx].ms)); setPlaying(false); return }
    setPlaying(true)
    const tick = (now: number) => {
      const speed = slow ? 0.4 : 1
      const ms = (now - t0) * speed
      const st = script.steps[idx]
      setFrame(frameFor(idx, ms))
      if (ms >= st.ms + 250) {
        if (all && idx < script.steps.length - 1) { idx++; t0 = now; onStep(idx) }
        else { setPlaying(false); return }
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }, [frameFor, onStep, reduced, script, slow])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  useEffect(() => { setFrame(frameFor(0, 0)) }, [frameFor])

  if (!script) return null
  const st = script.steps[active]
  const fr = frame ?? frameFor(0, 0)
  const ghost = st?.ghost

  return (
    <figure className="rig">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Animated diagram of the lower playfield and flippers">
        <defs>
          <radialGradient id="ballg" cx="35%" cy="35%" r="65%"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#d8d2cc" /><stop offset="1" stopColor="#7d746c" /></radialGradient>
          <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="0.9" fill="#2a1a10" /></pattern>
        </defs>
        <g transform={`translate(${fr.shake[0]} ${fr.shake[1]})`}>
          <rect x="0" y="0" width={W} height={H} fill="url(#dots)" />
          {(['L', 'R'] as Side[]).map(side => (
            <g key={side} transform={side === 'R' ? `translate(${W} 0) scale(-1 1)` : undefined} className="pf">
              <path d={parts.outerWall} className="wall" />
              <path d={parts.divider} className="wall" />
              <circle cx={parts.dividerPost[0]} cy={parts.dividerPost[1]} r="5" className="post" />
              <path d={parts.sling} className="sling" />
              <path d={parts.slingFace} className="rubber" />
              <path d={parts.apron} className="apron" />
            </g>
          ))}
          <text x="31" y="140" className="lbl" textAnchor="middle" transform="rotate(-90 31 140)">outlane</text>
          <text x="52.75" y="120" className="lbl" textAnchor="middle" transform="rotate(-90 52.75 120)">inlane</text>
          <text x="150" y="262" className="lbl" textAnchor="middle">drain</text>
          {ghost && <polyline points={ghost.map(p => p.join(',')).join(' ')} className="ghost" />}
          <polyline points={fr.trail.map(p => p.join(',')).join(' ')} className="trail" />
          {(['L', 'R'] as Side[]).map(side => (
            <g key={side} transform={`${side === 'R' ? `translate(${W} 0) scale(-1 1) ` : ''}translate(${PIVOT[0]} ${PIVOT[1]}) rotate(${side === 'L' ? fr.aL : fr.aR})`}>
              <path d={`M0 ${-BASE_R} L${FLIP_LEN} ${-TIP_R} A${TIP_R} ${TIP_R} 0 0 1 ${FLIP_LEN} ${TIP_R} L0 ${BASE_R} A${BASE_R} ${BASE_R} 0 0 1 0 ${-BASE_R}Z`} className="flipper" />
              <circle r="2.5" className="pivot" />
            </g>
          ))}
          {script.upper && (
            <g>
              <g transform={`translate(${UPPER_PIVOT[0]} ${UPPER_PIVOT[1]}) scale(-1 1) rotate(${fr.aU})`}>
                <path d={`M0 ${-BASE_R} L${FLIP_LEN} ${-TIP_R} A${TIP_R} ${TIP_R} 0 0 1 ${FLIP_LEN} ${TIP_R} L0 ${BASE_R} A${BASE_R} ${BASE_R} 0 0 1 0 ${-BASE_R}Z`} className="flipper" />
                <circle r="2.5" className="pivot" />
              </g>
              <text x={UPPER_PIVOT[0] + 4} y={UPPER_PIVOT[1] - 26} className="lbl" textAnchor="end">upper flipper</text>
            </g>
          )}
          <circle cx={fr.ball[0]} cy={fr.ball[1]} r={BALL_R} fill="url(#ballg)" />
        </g>
        {st?.label && fr && <text x={W / 2} y="22" className="cap" textAnchor="middle">{st.label}</text>}
      </svg>
      <div className="rig-controls">
        <button className="btn primary" onClick={() => run(0, true)} aria-label={playing ? 'Restart' : 'Play all steps'}>{playing ? '↺ Restart' : '▶ Play'}</button>
        <button className={`btn ${slow ? 'on' : ''}`} aria-pressed={slow} onClick={() => setSlow(s => !s)}>Slow-mo</button>
      </div>
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s.key} className={`step ${i === active ? 'active' : ''}`} onClick={e => { if (!(e.target as HTMLElement).closest('.term')) run(i, false) }}>
            <button className="num" aria-label={`Play step ${i + 1}`} aria-current={i === active ? 'step' : undefined}>{i + 1}</button>
            <span className="txt">{render(s.text)}</span>
          </li>
        ))}
      </ol>
    </figure>
  )
}
