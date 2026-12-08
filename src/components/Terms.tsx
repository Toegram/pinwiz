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

// Exit animation: Chrome animates a dialog leaving the top layer natively (overlay + discrete display).
// Safari and Firefox can't, so there we set data-closing, let the CSS exit transition play, then close().
let displayTransition: boolean | undefined
function canTransitionDisplay() {
  if (displayTransition !== undefined) return displayTransition
  if (!CSS.supports?.('transition-behavior', 'allow-discrete')) return (displayTransition = false)
  const probe = document.createElement('div')
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;'
  document.body.appendChild(probe)
  getComputedStyle(probe).display
  probe.style.display = 'none'
  displayTransition = getComputedStyle(probe).display === 'block'
  probe.remove()
  return displayTransition
}
const nativeExit = () => CSS.supports?.('overlay', 'auto') && canTransitionDisplay()

async function animatedClose(d: HTMLDialogElement | null) {
  if (!d?.open || d.hasAttribute('data-closing')) return
  if (!nativeExit()) {
    d.setAttribute('data-closing', '')
    const anims = d.getAnimations({ subtree: true })
    if (anims.length) await Promise.race([Promise.allSettled(anims.map(a => a.finished)), new Promise(r => setTimeout(r, 600))])
    if (!d.hasAttribute('data-closing')) return
    d.removeAttribute('data-closing')
  }
  d.close()
}

/** Glossary bottom sheet: a native modal <dialog>. The browser handles focus, Esc, the back gesture, the inert page and focus return. */
export function TermProvider({ children }: { children: ReactNode }) {
  // The last term stays rendered after closing so the sheet keeps its content while it animates out.
  const [shown, setShown] = useState<{ term: Term; n: number } | null>(null)
  const ref = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)
  useEffect(() => {
    const d = ref.current
    if (!shown || !d) return
    d.removeAttribute('data-closing')
    if (!d.open) d.showModal()
  }, [shown])
  const close = () => animatedClose(ref.current)
  const term = shown?.term
  return (
    <Ctx.Provider value={id => { const t = termById(id); if (t) setShown(s => ({ term: t, n: (s?.n ?? 0) + 1 })) }}>
      {children}
      <dialog
        ref={ref}
        className="sheet"
        aria-labelledby="sheet-title"
        {...{ closedby: 'any' }}
        onCancel={e => { e.preventDefault(); close() }}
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
