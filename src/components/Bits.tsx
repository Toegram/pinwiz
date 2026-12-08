import { Link, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'

export function Back({ to, label }: { to?: string; label: string }) {
  const nav = useNavigate()
  return (
    <div className="crumb">
      <button className="icon-btn" aria-label="Back" onClick={() => (to ? nav(to) : nav(-1))}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <span>{label}</span>
    </div>
  )
}
export const Level = ({ level }: { level: string }) => <span className={`level ${level}`}>{level}</span>
export function Card({ to, title, sub, children }: { to: string; title: string; sub?: string; children?: ReactNode }) {
  return <Link to={to} className="card"><span className="card-t">{title}</span>{sub && <span className="card-s">{sub}</span>}{children}</Link>
}
