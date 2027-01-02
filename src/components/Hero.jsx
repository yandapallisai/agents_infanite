import Panel from './Panel.jsx'
import Split from './Split.jsx'
import { hero, industryTime } from '../data/story.js'

export default function Hero({ goTo }) {
  return (
    <Panel look="hero" from={[-1, -0.5]} to={[0.4, 0.8]}>
      <h1 aria-label="Where Vision Meets Velocity">
        <Split className="l1">Where Vision</Split>{' '}
        <Split className="l2">Meets Velocity</Split>
      </h1>
      <div className="intro">
        <p><b>{hero.lead}</b> {hero.text}</p>
        <div className="actions">
          <a className="btn" href="#services" onClick={goTo(industryTime(0))}>See what we do</a>
        </div>
      </div>
    </Panel>
  )
}
