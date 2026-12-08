import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import { categories, tipsIn, tipById, termById } from '../content'
import { Back, Level } from '../components/Bits'
import { Rich, rich } from '../components/Terms'
import { FlipperRig } from '../rig/FlipperRig'
import { NotFound } from './NotFound'

export function TipsIndex() {
  return (
    <div className="page">
      <h1 className="dmd">General tips</h1>
      <p className="lede">Skills and know-how that work on any machine. New to pinball? Start at the top with Machine Anatomy.</p>
      {categories.map(c => (
        <section key={c.id} className="cat">
          <h2>{c.comingSoon ? c.title : <Link to={`/tips/${c.id}`}>{c.title}</Link>}</h2>
          <p className="muted">{c.blurb}</p>
          {c.comingSoon ? <p className="muted small">Coming soon.</p> : <TipList cat={c.id} />}
        </section>
      ))}
    </div>
  )
}

function TipList({ cat }: { cat: string }) {
  return (
    <ul className="list">
      {tipsIn(cat).map(t => (
        <li key={t.id}>
          <Link to={`/tips/${cat}/${t.id}`} className="row">
            <span className="row-t">{t.title}{t.animation && <span className="anim" aria-label="animated">▶</span>}</span>
            <Level level={t.level} />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Category() {
  const { cat = '' } = useParams()
  const c = categories.find(x => x.id === cat)
  if (!c || c.comingSoon) return <NotFound />
  return (
    <div className="page">
      <Back to="/tips" label="General tips" />
      <h1 className="dmd">{c.title}</h1>
      <p className="lede">{c.blurb}</p>
      <TipList cat={cat} />
    </div>
  )
}

export function TipPage() {
  const { cat = '', id = '' } = useParams()
  const t = tipById(id)
  const [step, setStep] = useState(0)
  if (!t || t.category !== cat) return <NotFound />
  const c = categories.find(x => x.id === cat)!
  const list = tipsIn(cat), i = list.indexOf(t), next = list[i + 1]
  return (
    <div className="page tip">
      <Back to={`/tips/${cat}`} label={c.title} />
      <div className="tip-head">
        <h1 className="dmd">{t.title}</h1>
        <Level level={t.level} />
      </div>
      <p className="lede"><Rich text={t.summary} /></p>
      <div className="tip-body">
        <div className="tip-main">
          {t.animation?.rig === 'flipper-rig'
            ? <FlipperRig key={t.id} script={t.animation.script} steps={t.steps} active={step} onStep={setStep} render={rich} />
            : <ol className="steps plain">{t.steps.map((s, k) => <li key={s.key} className="step"><span className="num">{k + 1}</span><span className="txt"><Rich text={s.text} /></span></li>)}</ol>}
        </div>
        <div className="tip-side">
          {t.why && <section className="panel"><h2 className="h">Why it matters</h2><p><Rich text={t.why} /></p></section>}
          {!!t.mistakes?.length && (
            <section className="panel">
              <h2 className="h">Common mistakes</h2>
              <dl className="mistakes">{t.mistakes.map(m => <div key={m.problem}><dt>{m.problem}</dt><dd><Rich text={m.fix} /></dd></div>)}</dl>
            </section>
          )}
          {!!t.related?.length && (
            <section className="related">
              <span className="meta">Related</span>
              <div className="chips">{t.related.map(r => {
                const rt = tipById(r)
                return rt ? <Link key={r} className="chip" to={`/tips/${rt.category}/${rt.id}`}>{rt.title}</Link>
                  : <Rich key={r} text={`[[${r}|${termById(r)?.term ?? r}]]`} />
              })}</div>
            </section>
          )}
          <p className="source">Source: {t.source ?? '—'}{t.confidence !== 'high' && <span className="badge">unconfirmed</span>}</p>
          {next && <Link className="btn next" to={`/tips/${cat}/${next.id}`}>Next: {next.title} →</Link>}
        </div>
      </div>
    </div>
  )
}
