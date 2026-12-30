import { EMAIL } from '../data/story.js'

export default function Nav({ hidden, goTo }) {
  return (
    <header id="nav" className={hidden ? 'off' : ''}>
      <a className="logo" href="#top" onClick={goTo(0)} aria-label="AgentsInfinite, back to start"><img src={`${import.meta.env.BASE_URL}logo.png`} alt="Agents Infinite" width="400" height="130" /></a>
      <nav>
        <a href="#story" onClick={goTo(1.6)}>Story</a>
        <a className="pill" href={`mailto:${EMAIL}`}>Contact</a>
      </nav>
    </header>
  )
}
