import { useLayoutEffect, useMemo, useRef } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { terms, glossaryCategories, tips, termById } from '../content'
import { Rich } from '../components/Terms'

export function Glossary() {
  const { id } = useParams()
  const [sp, setSp] = useSearchParams()
  const nav = useNavigate()
  const q = sp.get('q') ?? '', cat = sp.get('cat') ?? 'all'
  const openRef = useRef<HTMLLIElement>(null)

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return terms
      .filter(t => cat === 'all' || t.category === cat)
      .filter(t => !s || t.term.toLowerCase().includes(s) || t.aka?.some(a => a.toLowerCase().includes(s)) || t.short.toLowerCase().includes(s))
      .sort((a, b) => {
        if (!s) return a.term.localeCompare(b.term)
        const r = (t: typeof a) => (t.term.toLowerCase().startsWith(s) ? 0 : t.term.toLowerCase().includes(s) ? 1 : 2)
        return r(a) - r(b) || a.term.localeCompare(b.term)
      })
  }, [q, cat])

  // Arriving with a term already chosen (e.g. "Open in glossary" from a tip): bring it into view.
  // Tapping terms on this page doesn't scroll; instead the tapped row is held in place, so closing
  // a longer entry above it doesn't make the list jump.
  const tapped = useRef<{ el: HTMLElement; top: number } | null>(null)
  useLayoutEffect(() => {
    const t = tapped.current
    tapped.current = null
    if (t) { window.scrollBy(0, t.el.getBoundingClientRect().top - t.top); return }
    if (id) openRef.current?.scrollIntoView({ block: 'center' })
  }, [id])
  const toggle = (el: HTMLElement, to: string) => {
    tapped.current = { el, top: el.getBoundingClientRect().top }
    nav(to, { replace: true })
  }

  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v && v !== 'all' ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }
  const seeIn = (tid: string) => tips.find(t => t.id === tid)

  return (
    <div className="page">
      <h1 className="dmd">Glossary</h1>
      <label className="search">Search {terms.length} terms
        <input type="search" value={q} onChange={e => set('q', e.target.value)} placeholder="e.g. cradle, tilt, ramp" autoComplete="off" />
      </label>
      <div className="chips" role="group" aria-label="Filter by category">
        {['all', ...Object.keys(glossaryCategories)].map(c => (
          <button key={c} className={`chip ${cat === c ? 'on' : ''}`} aria-pressed={cat === c} onClick={() => set('cat', c)}>{c === 'all' ? 'All' : glossaryCategories[c]}</button>
        ))}
      </div>
      <p className="meta" aria-live="polite">{list.length} {list.length === 1 ? 'term' : 'terms'}</p>
      <ul className="glossary">
        {list.map(t => {
          const open = t.id === id
          const tip = seeIn(t.id)
          return (
            <li key={t.id} ref={open ? openRef : undefined} className={open ? 'open' : ''}>
              <button className="g-head" aria-expanded={open} onClick={e => toggle(e.currentTarget, open ? `/glossary${sp.size ? '?' + sp : ''}` : `/glossary/${t.id}${sp.size ? '?' + sp : ''}`)}>
                <span className="g-term">{t.term}{t.game && <span className="game-tag"> · {t.game}</span>}</span>
                <span className="g-short">{t.short}</span>
              </button>
              {open && (
                <div className="g-more">
                  {t.aka?.length ? <span className="meta">Also called: {t.aka.join(', ')}</span> : null}
                  {t.tip && <p className="coach">Coach’s tip: {t.tip}</p>}
                  {tip && <Link className="link" to={`/tips/${tip.category}/${tip.id}`}>See it in: {tip.title} →</Link>}
                  {!!t.related?.length && <span className="meta">Related: {t.related.filter(termById).map((r, i) => <span key={r}>{i ? ', ' : ''}<Rich text={`[[${r}|${termById(r)!.term}]]`} /></span>)}</span>}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {!list.length && <p className="muted">No match. Try a shorter word.</p>}
    </div>
  )
}
