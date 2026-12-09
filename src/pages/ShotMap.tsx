import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { games, shotMapFor, shotById, parseFrom, entriesUsingShot, type Pos, type Shot } from '../content'
import { Back } from '../components/Bits'
import { NotFound } from './NotFound'

// The map image is a crop of Stern's playfield photo (2240x3772). Shot positions (photoPos) are 0-1 across the
// whole photo, so the SVG overlay uses photo pixels with a viewBox equal to the crop, and HTML markers use
// percentages inside the crop. Keep CROP in sync with scripts/make-icons.mjs, which cuts img/jp-pro-shotmap.jpg.
const PW = 2240, PH = 3772
const CROP = { x: 0.14, y: 0.05, w: 0.72, h: 0.73 }
const RATIO = (CROP.w * PW) / (CROP.h * PH)
const px = (p: Pos) => [p.x * PW, p.y * PH] as const
const pct = (p: Pos) => ({ left: `${((p.x - CROP.x) / CROP.w) * 100}%`, top: `${((p.y - CROP.y) / CROP.h) * 100}%` })
const BALL_R = 38 // a 1 1/16" ball on the ~20" wide playfield, in photo pixels

const KIND: Record<string, string> = {
  ramp: 'Ramp', orbit: 'Orbit', lane: 'Lane', standup: 'Standup target', spinner: 'Spinner', toy: 'Toy',
  bumpers: 'Pop bumpers and target', 'target-bank': 'Target bank'
}
const FILTERS = [['all', 'All shots'], ['left-flipper', 'Left flipper'], ['right-flipper', 'Right flipper'], ['upper-right-flipper', 'Upper flipper']] as const

export function ShotMapPage() {
  const { game = '' } = useParams()
  const [sp, setSp] = useSearchParams()
  const g = games.find(x => x.id === game)
  const map = shotMapFor(game)
  if (!g || !map) return <NotFound />

  const fl = sp.get('from') ?? 'all'
  const sel = shotById(game, sp.get('shot') ?? '') ?? shotById(game, 'left-ramp') ?? map.shots[0]
  const froms = (s: Shot) => (s.shotFrom ?? []).map(parseFrom)
  const shootable = (s: Shot) => fl === 'all' || froms(s).some(f => f.id === fl)
  const flipper = (id?: string) => map.flippers.find(f => f.id === id)
  const startId = fl !== 'all' && shootable(sel) ? fl : froms(sel)[0]?.id
  const start = flipper(startId)
  const back = flipper(sel.feedsTo)
  const update = (k: string, v: string) => { const n = new URLSearchParams(sp); v === 'all' ? n.delete(k) : n.set(k, v); setSp(n, { replace: true }) }

  return (
    <div className="page shotmap-page">
      <Back to={`/games/${game}`} label={`${g.name} Pro`} />
      <h1 className="dmd">Shot map</h1>
      <div className="shotmap">
        <div className="sm-filters chips" role="group" aria-label="Show shots from">
          {FILTERS.map(([id, label]) => <button key={id} className={`chip ${fl === id ? 'on' : ''}`} aria-pressed={fl === id} onClick={() => update('from', id)}>{label}</button>)}
        </div>
        <ShotDetail game={game} shot={sel} startName={start?.name} startNote={froms(sel).find(f => f.id === startId)?.note} backName={back?.name} />
        <Playfield game={game} shots={map.shots} flippers={map.flippers} sel={sel} start={start?.photoPos} back={back?.photoPos}
          caption={<><b>{sel.name}</b>{start ? `${start.name}${back ? ` → ${back.name.toLowerCase()}` : ''}` : 'Flipper not mapped yet'}</>}
          shootable={shootable} onPick={id => update('shot', id)} onFlipper={id => update('from', fl === id ? 'all' : id)} filter={fl} />
      </div>
      <p className="source">Positions from the Stern service manual, fitted to Stern's playfield photo. Shot routes from the rulesheet and two tutorial videos · code {map.codeVersion}</p>
    </div>
  )
}

function Playfield({ shots, flippers, sel, start, back, shootable, onPick, onFlipper, filter, caption }: {
  game: string; caption: React.ReactNode; shots: Shot[]; flippers: { id: string; name: string; photoPos: Pos }[]; sel: Shot; start?: Pos; back?: Pos
  shootable: (s: Shot) => boolean; onPick: (id: string) => void; onFlipper: (id: string) => void; filter: string
}) {
  const ball = useRef<SVGCircleElement>(null), trail = useRef<SVGPathElement>(null)
  const [arrived, setArrived] = useState(false)
  const [run, setRun] = useState(0)
  const [x0, y0] = start ? px(start) : [0, 0], [x1, y1] = px(sel.photoPos)

  // Roll the ball from the flipper to the shot (decelerating), drawing a trail behind it.
  useEffect(() => {
    setArrived(false)
    if (!start || !ball.current || !trail.current) return
    const b = ball.current, tr = trail.current
    const place = (t: number) => {
      b.setAttribute('cx', String(x0 + (x1 - x0) * t)); b.setAttribute('cy', String(y0 + (y1 - y0) * t))
      tr.style.strokeDasharray = `${t} 1`
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { place(1); setArrived(true); return }
    const dur = 650 + Math.hypot(x1 - x0, y1 - y0) * 0.35
    let raf = 0, t0 = 0
    const tick = (now: number) => {
      t0 ||= now
      const t = Math.min(1, (now - t0) / dur)
      place(1 - (1 - t) ** 2)
      if (t < 1) raf = requestAnimationFrame(tick); else setArrived(true)
    }
    place(0)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sel.id, x0, y0, run])

  return (
    <div className="sm-map-col">
      <div className="sm-map" style={{ ['--ratio' as string]: RATIO }}>
        <img src="img/jp-pro-shotmap.jpg" alt="Jurassic Park Pro playfield, seen from above" />
        <p className="sm-caption" aria-hidden="true">{caption}</p>
        <svg viewBox={`${CROP.x * PW} ${CROP.y * PH} ${CROP.w * PW} ${CROP.h * PH}`} preserveAspectRatio="none" aria-hidden="true" className={arrived ? 'arrived' : ''}>
          {/* spotlight: darken the playfield away from the selected shot */}
          <defs>
            <radialGradient id="sm-spot" gradientUnits="userSpaceOnUse" cx={x1} cy={y1} r={CROP.w * PW * 0.62}>
              <stop offset="0" stopColor="#000" stopOpacity="0" />
              <stop offset=".22" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity=".62" />
            </radialGradient>
          </defs>
          <rect key={sel.id} className="sm-spot" x={CROP.x * PW} y={CROP.y * PH} width={CROP.w * PW} height={CROP.h * PH} fill="url(#sm-spot)" />
          {start && <path ref={trail} className="sm-trail" d={`M${x0} ${y0} L${x1} ${y1}`} pathLength={1} />}
          {start && <circle ref={ball} className="sm-ball" r={BALL_R} cx={x0} cy={y0} />}
          {arrived && <circle className="sm-hit" r={BALL_R * 2.2} cx={x1} cy={y1} />}
          {arrived && back && <circle className="sm-back" r={BALL_R * 2} cx={px(back)[0]} cy={px(back)[1]} />}
        </svg>
        {flippers.map(f => (
          <button key={f.id} className={`sm-flipper ${filter === f.id ? 'on' : ''} ${sel.feedsTo === f.id && arrived ? 'back' : ''}`} style={pct(f.photoPos)}
            aria-pressed={filter === f.id} aria-label={`Show shots from the ${f.name.toLowerCase()}`} onClick={() => onFlipper(f.id)}>
            {f.id === 'left-flipper' ? 'L' : f.id === 'right-flipper' ? 'R' : 'U'}
          </button>
        ))}
        {shots.map(s => (
          <button key={s.id} className={`sm-shot ${s.id === sel.id ? 'sel' : ''} ${shootable(s) ? '' : 'dim'}`} style={pct(s.photoPos)}
            aria-label={s.name} aria-pressed={s.id === sel.id} onClick={() => { s.id === sel.id ? setRun(r => r + 1) : onPick(s.id) }} />
        ))}
      </div>
      {start && <button className="btn sm-replay" onClick={() => setRun(r => r + 1)}>▶ Replay shot</button>}
    </div>
  )
}

function ShotDetail({ game, shot, startName, startNote, backName }: { game: string; shot: Shot; startName?: string; startNote?: string; backName?: string }) {
  const uses = entriesUsingShot(game, shot.id)
  return (
    <section className="panel sm-detail" aria-live="polite">
      <div className="sm-detail-head">
        <h2>{shot.name}</h2>
        <span className="meta">{KIND[shot.kind] ?? shot.kind}{shot.aka?.length ? ` · ${shot.aka.join(', ')}` : ''}</span>
      </div>
      <div className="sm-route">
        <div><span className="meta">Shoot it from</span>{startName ? <>{startName}{startNote && <span className="meta"> ({startNote})</span>}</> : <span className="muted">Not mapped yet: check on your machine</span>}</div>
        <div><span className="meta">Ball goes to</span>{backName ?? <span className="muted">—</span>}</div>
      </div>
      {!!shot.does?.length && <ul className="points">{shot.does.map(d => <li key={d}>{d}</li>)}</ul>}
      {shot.variantNotes?.pro && <p className="note pro"><b>On the Pro</b> {shot.variantNotes.pro}</p>}
      {shot.notes && <p className="small sm-notes">{shot.notes}</p>}
      {!!uses.length && (
        <div className="related">
          <span className="meta">In the rules</span>
          <div className="chips">{uses.map(({ section, entry }) => <Link key={section.id + entry.id} className="chip" to={`/games/${game}/rules/${section.id}?e=${entry.id}`}>{entry.title}</Link>)}</div>
        </div>
      )}
      {shot.confidence && shot.confidence !== 'high' && <span className="badge">position unconfirmed</span>}
    </section>
  )
}
