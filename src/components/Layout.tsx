import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { categories, games } from '../content'

const Icon = {
  home: <path d="M3 11l9-7 9 7v9H3z" />,
  tips: <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />,
  games: <><rect x="6" y="2" width="12" height="20" rx="2" /><circle cx="12" cy="9" r="2" /></>,
  glossary: <path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z" />,
}
const svg = (k: keyof typeof Icon) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{Icon[k]}</svg>

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="app">
      <a href="#main" className="skip">Skip to content</a>
      <nav className="sidebar" aria-label="Main">
        <NavLink to="/" className="logo">PinWiz</NavLink>
        <NavLink to="/" end>Home</NavLink>
        <span className="side-h">General tips</span>
        {categories.map(c => c.comingSoon
          ? <span key={c.id} className="soon">{c.title} <small>soon</small></span>
          : <NavLink key={c.id} to={`/tips/${c.id}`}>{c.title}</NavLink>)}
        <span className="side-h">Games</span>
        {games.map(g => <NavLink key={g.id} to={`/games/${g.id}`}>{g.name} · Pro</NavLink>)}
        <NavLink to="/glossary" className="side-bottom">Glossary</NavLink>
      </nav>
      <main id="main"><Outlet /></main>
      <nav className="tabbar" aria-label="Main">
        <NavLink to="/" end>{svg('home')}Home</NavLink>
        <NavLink to="/tips">{svg('tips')}Tips</NavLink>
        <NavLink to="/games">{svg('games')}Games</NavLink>
        <NavLink to="/glossary">{svg('glossary')}Glossary</NavLink>
      </nav>
    </div>
  )
}
