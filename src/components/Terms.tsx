import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { termById, tipById, glossaryCategories, type Term } from '../content'

const Ctx = createContext<(id: string) => void>(() => {})

// Light dismiss: Chrome and Firefox do it natively with closedby="any". Safari (iPhone) lacks it, so we check
// that the press and the release both land outside the dialog box (Modern Web Guidance: dialog fallback).
const nativeClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype
const outside = (e: React.PointerEvent<HTMLDialogElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
}

/** Glossary bottom sheet: a native modal <dialog>. The browser handles focus, Esc, the back gesture, the inert page and focus return. */
export function TermProvider({ children }: { children: ReactNode }) {
  const [term, setTerm] = useState<Term | null>(null)
  const ref = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)
  useEffect(() => {
    const d = ref.current
    if (term && d && !d.open) d.showModal()
  }, [term])
  const close = () => ref.current?.close()
  return (
    <Ctx.Provider value={id => setTerm(termById(id) ?? null)}>
      {children}
      <dialog
        ref={ref}
        className="sheet"
        aria-labelledby="sheet-title"
        {...{ closedby: 'any' }}
        onClose={() => setTerm(null)}
        onPointerDown={nativeClosedBy ? undefined : e => { pressedOutside.current = outside(e) }}
        onPointerUp={nativeClosedBy ? undefined : e => { if (pressedOutside.current && outside(e)) close() }}
      >
        {term && <>
          <div className="sheet-head">
            <h1 id="sheet-title">{term.term}</h1>
            <button type="button" className="icon-btn" onClick={close} aria-label="Close" autoFocus>✕</button>
          </div>
          <span className="meta">{glossaryCategories[term.category ?? ''] ?? ''}{term.aka?.length ? ` · also: ${term.aka.join(', ')}` : ''}</span>
          <p>{term.short}</p>
          {term.tip && <p className="coach">Coach’s tip: {term.tip}</p>}
          <Link to={`/glossary/${term.id}`} onClick={close} className="link">Open in glossary →</Link>
        </>}
      </dialog>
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
