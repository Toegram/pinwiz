import { Link } from 'react-router-dom'
export function NotFound() {
  return <div className="page"><h1 className="dmd">TILT</h1><p className="lede">That page drained. <Link className="link" to="/">Back to Home</Link></p></div>
}
