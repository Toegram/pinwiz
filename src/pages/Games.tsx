import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useLayoutEffect } from 'react'
import { games, terms, sectionsFor, shotById, shotMapFor, type GameEntry } from '../content'
import { Back, Level } from '../components/Bits'
import { Rich } from '../components/Terms'
import { NotFound } from './NotFound'

export function Games() {
  return (
    <div className="page">
      <h1 className="dmd">Games</h1>
      {games.map(g => (
        <Link key={g.id} to={`/games/${g.id}`} className="game-card">
          <img src="img/jp-pro-playfield.jpg" alt="" />
          <span><span className="card-t">{g.name}</span><span className="meta">{g.manufacturer} · {g.year} · code {g.codeVersion}</span>
            <span className="meta">{g.variants.map((v: any) => `${v.name}${v.status === 'planned' ? ' (later)' : ''}`).join(' · ')}</span></span>
        </Link>
      ))}
    </div>
  )
}

type GameLink = { group: 'stern' | 'community'; title: string; url: string; note: string; kind?: string }

/** Game hub: facts, the playfield and shot map, every guide section, and the sources we used. */
export function GamePage() {
  const { game = '' } = useParams()
  const g = games.find(x => x.id === game)
  if (!g) return <NotFound />
  const nTerms = terms.filter(t => t.category === game).length
  const secs = sectionsFor(game)
  const nShots = shotMapFor(game)?.shots.length ?? 0
  const nEntries = secs.reduce((n, s) => n + s.entries.length, 0)
  const links = ((g as { links?: GameLink[] }).links ?? [])
  const checked = new Date(g.codeVersionChecked).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
  return (
    <div className="page game-hub">
      <Back to="/games" label="Games" />
      <header className="game-head">
        <h1 className="dmd">{g.name} <span className="dim">Pro</span></h1>
        <p className="lede">Shots, rules and strategy for Stern's {g.year} {g.name} Pro, on code {g.codeVersion}.</p>
        <dl className="facts">
          <div><dt>Maker</dt><dd>{g.manufacturer}</dd></div>
          <div><dt>Year</dt><dd>{g.year}</dd></div>
          <div><dt>Designer</dt><dd>{g.designer}</dd></div>
          <div><dt>Code</dt><dd>{g.codeVersion} <span className="meta">checked {checked}</span></dd></div>
        </dl>
      </header>

      <div className="game-split">
        <Link to={`/games/${game}/shots`} className="playfield-link" aria-label="Open the shot map">
          <img className="playfield" src="img/jp-pro-playfield.jpg" alt={`${g.name} Pro playfield, top-down`} />
          <span className="playfield-cta">▶ Shot map</span>
        </Link>
        <div className="hub-main">
          <ul className="stats" aria-label="In this guide">
            <li><b>{nShots}</b> shots</li>
            <li><b>{secs.length}</b> sections</li>
            <li><b>{nEntries}</b> topics</li>
            <li><b>{nTerms}</b> terms</li>
          </ul>
          <div className="start-here">
            <span className="meta">New to this game?</span>
            <div className="sec-nav">
              <Link className="btn next" to={`/games/${game}/rules/strategy?e=beginner-plan`}>Start with the beginner plan →</Link>
              <Link className="btn" to={`/games/${game}/shots`}>Learn the shots</Link>
            </div>
          </div>
          <h2 className="dmd hub-h">The guide</h2>
          <ol className="list guide-list">
            <li>
              <Link to={`/games/${game}/shots`} className="row">
                <span className="gnum" aria-hidden="true">▶</span>
                <span><span className="row-t">Shot map</span><span className="row-s">Every shot, where to shoot it from and where the ball goes</span></span>
              </Link>
            </li>
            {secs.map((s, k) => (
              <li key={s.id}>
                <Link to={`/games/${game}/rules/${s.id}`} className="row">
                  <span className="gnum" aria-hidden="true">{k + 1}</span>
                  <span><span className="row-t">{s.title}</span><span className="row-s">{s.blurb}</span></span>
                </Link>
              </li>
            ))}
          </ol>
          <Link className="link" to={`/glossary?cat=${game}`}>{nTerms} Jurassic Park terms in the glossary →</Link>
        </div>
      </div>

      {!!links.length && (
        <section className="links-sec" aria-labelledby="links-h">
          <h2 id="links-h" className="dmd hub-h">Links and sources</h2>
          {([['stern', 'Official, from Stern'], ['community', 'Community guides we used']] as const).map(([grp, label]) => (
            <div key={grp} className="link-group">
              <h3>{label}</h3>
              <ul className="ext-list">
                {links.filter(l => l.group === grp).map(l => (
                  <li key={l.url}>
                    <a className="ext" href={l.url} target="_blank" rel="noopener noreferrer">
                      <span className="ext-t">{l.title}{l.kind && <span className="ext-kind">{l.kind}</span>}</span>
                      <span className="ext-n">{l.note}</span>
                      <span className="ext-host">{new URL(l.url).hostname.replace(/^www\./, '')}</span>
                      <svg className="ext-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="source">PinWiz is a personal fan guide, not affiliated with Stern Pinball or Universal. Links open the original sites.</p>
        </section>
      )}
    </div>
  )
}

export function ShotChip({ game, id, label }: { game: string; id: string; label?: string }) {
  const s = shotById(game, id)
  if (!s) return null
  return <Link className="chip shot-chip" to={`/games/${game}/shots?shot=${id}`}><span className="dot" aria-hidden="true" />{label ?? s.name}</Link>
}

/** One rules or strategy section. ?e=<entry id> scrolls to an entry. */
export function RulesSection() {
  const { game = '', section = '' } = useParams()
  const [sp] = useSearchParams()
  const g = games.find(x => x.id === game)
  const secs = sectionsFor(game)
  const i = secs.findIndex(s => s.id === section)
  const s = secs[i]
  const target = sp.get('e')
  useLayoutEffect(() => { if (target) document.getElementById(`e-${target}`)?.scrollIntoView({ block: 'start' }) }, [target, section])
  if (!g || !s) return <NotFound />
  const next = secs[i + 1], prev = secs[i - 1]
  return (
    <div className="page rules">
      <Back to={`/games/${game}`} label={`${g.name} Pro`} />
      <h1 className="dmd">{s.title}</h1>
      <p className="lede"><Rich text={s.intro} /></p>
      <nav className="chips jump" aria-label="In this section">
        {s.entries.map(e => <Link key={e.id} className="chip" to={`?e=${e.id}`} replace>{e.title}</Link>)}
      </nav>
      <div className="entries">
        {s.entries.map(e => <Entry key={e.id} game={game} e={e} />)}
      </div>
      <p className="source">Source: {s.source} · code {s.codeVersion} · not yet checked on the machine</p>
      <div className="sec-nav">
        {prev && <Link className="btn" to={`/games/${game}/rules/${prev.id}`}>← {prev.title}</Link>}
        {next && <Link className="btn next" to={`/games/${game}/rules/${next.id}`}>Next: {next.title} →</Link>}
      </div>
    </div>
  )
}

function Entry({ game, e }: { game: string; e: GameEntry }) {
  const stepShots = new Set(e.steps?.map(s => s.shot).filter(Boolean))
  const extraShots = (e.shots ?? []).filter(id => !stepShots.has(id) && !e.options?.some(o => o.shot === id))
  return (
    <section className="panel entry" id={`e-${e.id}`} aria-labelledby={`t-${e.id}`}>
      <div className="entry-head"><h2 id={`t-${e.id}`}>{e.title}</h2><Level level={e.level} /></div>
      <p className="entry-sum"><Rich text={e.summary} /></p>
      {!!e.steps?.length && (
        <ol className="steps plain">
          {e.steps.map((st, k) => (
            <li key={k} className="step"><span className="num">{k + 1}</span>
              <span className="txt">{st.shot && <ShotChip game={game} id={st.shot} />}<Rich text={st.text} /></span></li>
          ))}
        </ol>
      )}
      {!!e.options?.length && (
        <ul className="options">
          {e.options.map((o, k) => (
            <li key={k}>{o.shot ? <ShotChip game={game} id={o.shot} /> : null}{o.from && <span className="meta">from the {o.from}</span>}<span className="award"><Rich text={o.award} /></span></li>
          ))}
        </ul>
      )}
      {e.table && <Table t={e.table} labelledBy={`t-${e.id}`} />}
      {!!e.points?.length && <ul className="points">{e.points.map((p, k) => <li key={k}><Rich text={p} /></li>)}</ul>}
      {e.proNote && <p className="note pro"><b>On the Pro</b> <Rich text={e.proNote} /></p>}
      {e.watchOut && <p className="note warn"><b>Watch out</b> <Rich text={e.watchOut} /></p>}
      {e.coachNote && <p className="coach">Coach’s tip: <Rich text={e.coachNote} /></p>}
      {!!extraShots.length && <div className="chips">{extraShots.map(id => <ShotChip key={id} game={game} id={id} />)}</div>}
      {e.link && <Link className="link" to={`/games/${game}/rules/${e.link.section}${e.link.entry ? `?e=${e.link.entry}` : ''}`}>{e.link.label} →</Link>}
    </section>
  )
}

/** Responsive table (Modern Web Guidance: responsive-table): scrolls with sticky headers when wide,
    stacks into one card per row in narrow containers, with column labels injected from CSS variables. */
function Table({ t, labelledBy }: { t: NonNullable<GameEntry['table']>; labelledBy: string }) {
  const labels = Object.fromEntries(t.columns.map((c, k) => [`--label-${k + 1}`, JSON.stringify(c)]))
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-labelledby={labelledBy}>
      <table style={labels as React.CSSProperties}>
        <thead><tr>{t.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{t.rows.map((r, k) => <tr key={k}>{r.map((c, j) => j === 0 ? <th key={j} scope="row"><Rich text={c} /></th> : <td key={j}><Rich text={c} /></td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

