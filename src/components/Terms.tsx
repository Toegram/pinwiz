import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { termById, tipById, glossaryCategories, type Term } from '../content'

const Ctx = createContext<(id: string) => void>(() => {})

export function TermProvider({ children }: { children: ReactNode }) {
  const [term, setTerm] = useState<Term | null>(null)
  useEffect(() => {
    if (!term) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setTerm(null)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [term])
  return (
    <Ctx.Provider value={id => setTerm(termById(id) ?? null)}>
      {children}
      {term && (
        <div className="sheet-backdrop" onClick={() => setTerm(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onClick={e => e.stopPropagation()}>
            <div className="sheet-head">
              <h2 id="sheet-title">{term.term}</h2>
              <button className="icon-btn" onClick={() => setTerm(null)} aria-label="Close" autoFocus>✕</button>
            </div>
            <span className="meta">{glossaryCategories[term.category ?? ''] ?? ''}{term.aka?.length ? ` · also: ${term.aka.join(', ')}` : ''}</span>
            <p>{term.short}</p>
            {term.tip && <p className="coach">Coach’s tip: {term.tip}</p>}
            <Link to={`/glossary/${term.id}`} onClick={() => setTerm(null)} className="link">Open in glossary →</Link>
          </div>
        </div>
      )}
    </Ctx.Provider>
  )
}

/** Renders text with [[term-id]] or [[term-id|shown text]] links (a tip id links to that tip). Letters glued after the link ("[[cradle]]d") stay part of it. */
export function Rich({ text }: { text: string }) {
  const open = useContext(Ctx)
  const out: ReactNode[] = []
  const re = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]([a-z]*)/g
  let last = 0, m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    out.push(text.slice(last, m.index))
    const id = m[1], label = (m[2] ?? id.replace(/-/g, ' ')) + m[3]
    const tip = termById(id) ? null : tipById(id)
    out.push(termById(id)
      ? <button key={m.index} className="term" onClick={() => open(id)}>{label}</button>
      : tip ? <Link key={m.index} className="term" to={`/tips/${tip.category}/${tip.id}`}>{label}</Link>
      : label)
    last = re.lastIndex
  }
  out.push(text.slice(last))
  return <>{out}</>
}
export const rich = (t: string) => <Rich text={t} />
