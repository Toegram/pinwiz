import { Link, useParams } from 'react-router-dom'
import { games, terms } from '../content'
import { Back } from '../components/Bits'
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

export function GamePage() {
  const { game } = useParams()
  const g = games.find(x => x.id === game)
  if (!g) return <NotFound />
  const n = terms.filter(t => t.category === 'jurassic-park').length
  return (
    <div className="page">
      <Back to="/games" label="Games" />
      <h1 className="dmd">{g.name} <span className="dim">Pro</span></h1>
      <p className="lede">{g.manufacturer} · {g.year} · designed by {g.designer} · code {g.codeVersion}</p>
      <div className="game-split">
        <img className="playfield" src="img/jp-pro-playfield.jpg" alt={`${g.name} Pro playfield, top-down`} />
        <div>
          <section className="panel">
            <h2 className="h">Coming in Phase 2</h2>
            <p>The interactive shot map, skill shots, Paddocks, multiballs and strategy for this game are mapped and drafted. They land in the next phase.</p>
          </section>
          <Link className="btn" to="/glossary?cat=jurassic-park">{n} Jurassic Park terms in the glossary →</Link>
        </div>
      </div>
    </div>
  )
}
