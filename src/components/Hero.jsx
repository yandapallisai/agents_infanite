import Panel from './Panel.jsx'
import Split from './Split.jsx'

export default function Hero({ goTo }) {
  return (
    <Panel look="hero" from={[-1, -0.5]} to={[0.35, 0.95]}>
      <h1 aria-label="Where Vision Meets Velocity">
        <Split by="chars" className="l1">Where Vision</Split>
        <Split by="chars" className="l2">Meets Velocity</Split>
      </h1>
      <div className="intro">
        <p>AI agents that think, learn and adapt, working alongside people.</p>
        <a className="btn" href="#story" onClick={goTo(1.6)}>Start the story</a>
      </div>
    </Panel>
  )
}
