import wizard from '../assets/wizard.png'
import { Link } from 'react-router-dom'
import { categories, tips, tipsIn, games } from '../content'
import { Card, Level } from '../components/Bits'
import { Rich } from '../components/Terms'

export function Home() {
  const day = Math.floor(Date.now() / 86_400_000)
  const tip = tips[day % tips.length]
  const jp = games[0]
  return (
    <div className="page">
      <header className="hero">
        <div>
          <h1 className="dmd big">PinWiz</h1>
          <p className="sub">Your Personal Pinball Wizard</p>
        </div>
        <img className="wiz" src={wizard} alt="" />
      </header>
      <Link to={`/games/${jp.id}`} className="game-card">
        <img src="img/jp-pro-playfield.jpg" alt="" />
        <span>
          <span className="meta">Game</span>
          <span className="card-t">{jp.name} Pro</span>
          <span className="meta">Stern · code {jp.codeVersion}</span>
        </span>
      </Link>
      <h2 className="dmd">General tips</h2>
      <div className="grid2">
        {categories.map(c => c.comingSoon
          ? <div key={c.id} className="card disabled"><span className="card-t">{c.title}</span><span className="card-s">Coming soon</span></div>
          : <Card key={c.id} to={`/tips/${c.id}`} title={c.title} sub={`${tipsIn(c.id).length} tips`} />)}
      </div>
      <section className="panel">
        <span className="meta">Tip of the day · <Level level={tip.level} /></span>
        <h3>{tip.title}</h3>
        <p><Rich text={tip.summary} /></p>
        <Link to={`/tips/${tip.category}/${tip.id}`} className="btn primary">{tip.animation ? '▶ Watch it' : 'Read it'}</Link>
      </section>
    </div>
  )
}
