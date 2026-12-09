import wizard from '../assets/wizard.png'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { categories, games, tipsIn, sectionsFor } from '../content'

const Icon = {
  home: <path d="M3 11l9-7 9 7v9H3z" />,
  tips: <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />,
  games: <><rect x="6" y="2" width="12" height="20" rx="2" /><circle cx="12" cy="9" r="2" /></>,
  glossary: <path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z" />,
}
const svg = (k: keyof typeof Icon) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{Icon[k]}</svg>

export function Layout() {
  const { pathname } = useLocation()
  // One key per page; the glossary is one page whether or not a term is open, so expanding a term
  // neither scrolls to the top nor replays the entry animation.
  const pageKey = pathname.startsWith('/glossary') ? '/glossary' : pathname
  useEffect(() => { window.scrollTo(0, 0) }, [pageKey])
  return (
    <div className="app">
      <a href="#main" className="skip">Skip to content</a>
      <nav className="sidebar" aria-label="Main">
        <NavLink to="/" className="logo">PinWiz<img className="wiz" src={wizard} alt="" /></NavLink>
        <NavLink to="/" end>Home</NavLink>
        <span className="side-h">General tips</span>
        {categories.map(c => c.comingSoon
          ? <span key={c.id} className="soon">{c.title} <small>soon</small></span>
          : <Folder key={c.id} title={c.title} base={`/tips/${c.id}`} pathname={pathname} count={tipsIn(c.id).length}
              items={tipsIn(c.id).map(t => ({ to: `/tips/${c.id}/${t.id}`, label: t.title }))} />)}
        <span className="side-h">Games</span>
        {games.map(g => <Folder key={g.id} title={`${g.name} · Pro`} base={`/games/${g.id}`} pathname={pathname}
          items={[{ to: `/games/${g.id}/shots`, label: 'Shot map' }, ...sectionsFor(g.id).map(s => ({ to: `/games/${g.id}/rules/${s.id}`, label: s.title }))]} />)}
        <NavLink to="/glossary" className="side-bottom">Glossary</NavLink>
      </nav>
      {/* keyed so each page change replays the entry animation */}
      <main id="main"><div className="page-in" key={pageKey}><Outlet /></div></main>
      <nav className="tabbar" aria-label="Main">
        <NavLink to="/" end>{svg('home')}Home</NavLink>
        <NavLink to="/tips">{svg('tips')}Tips</NavLink>
        <NavLink to="/games">{svg('games')}Games</NavLink>
        <NavLink to="/glossary">{svg('glossary')}Glossary</NavLink>
      </nav>
    </div>
  )
}

/** A sidebar folder (a tip category or a game): native <details> listing its pages. Opens by itself when you're on one of them. */
function Folder({ title, base, items, pathname, count }: { title: string; base: string; items: { to: string; label: string }[]; pathname: string; count?: number }) {
  const inside = pathname === base || pathname.startsWith(base + '/')
  const [open, setOpen] = useState(inside)
  useEffect(() => { if (inside) setOpen(true) }, [inside])
  return (
    <details className={`folder ${inside ? 'inside' : ''}`} open={open} onToggle={e => setOpen(e.currentTarget.open)}>
      <summary className="folder-btn">
        <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        <span>{title}</span>
        {count !== undefined && <span className="count">{count}</span>}
      </summary>
      <div className="folder-list">
        <NavLink to={base} end>Overview</NavLink>
        {items.map(i => <NavLink key={i.to} to={i.to}>{i.label}</NavLink>)}
      </div>
    </details>
  )
}
