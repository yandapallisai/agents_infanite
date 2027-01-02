import Panel from './Panel.jsx'
import Split from './Split.jsx'
import { industries, industryTime } from '../data/story.js'

// The four industries on the robot's screen. useStory marks the one in view; a click scrolls to it.
export default function Industries({ goTo }) {
  return (
    <Panel look="side fields" from={[0.78, 0.9]} to={[1.26, 1.5]}>
      <Split as="h2">AI for every industry.</Split>
      <ul data-steps>
        {industries.map(({ name, tint, text }, i) => (
          <li key={name} style={{ '--tint': `var(--${tint})` }}>
            <button type="button" onClick={goTo(industryTime(i))}>{name}</button>
            <div><p>{text}</p></div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
