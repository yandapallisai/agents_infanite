import { useCallback, useEffect, useRef, useState } from 'react'
import Scene from './components/Scene.jsx'
import Loader from './components/Loader.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Panel from './components/Panel.jsx'
import Split from './components/Split.jsx'
import Contact from './components/Contact.jsx'
import Progress from './components/Progress.jsx'
import { useStory } from './hooks/useStory.js'
import { chapters } from './data/story.js'

export default function App() {
  const rootRef = useRef(null), trackRef = useRef(null), progressRef = useRef(null), worldRef = useRef(null)
  const [ready, setReady] = useState(false)
  const { past, ended, goTo } = useStory({ rootRef, trackRef, progressRef, worldRef })

  const onReady = useCallback(() => setReady(true), [])
  const onDone = useCallback(() => { document.body.classList.add('ready'); worldRef.current?.begin() }, [])
  useEffect(() => () => document.body.classList.remove('ready'), [])

  return (
    <>
      <Loader ready={ready} onDone={onDone} />
      <Scene worldRef={worldRef} onReady={onReady} />
      <Nav hidden={past} goTo={goTo} />
      <main id="top" ref={rootRef}>
        <Hero goTo={goTo} />
        {chapters.map((c) => (
          <Panel key={c.title} id={c.id} look={c.look} from={c.in} to={c.out}>
            <Split as="h2" by={c.split}>{c.title}</Split>
            {c.text && <p>{c.text}</p>}
          </Panel>
        ))}
        <div id="track" ref={trackRef} aria-hidden="true" />
        <Contact goTo={goTo} />
      </main>
      <Progress hidden={ended} pathRef={progressRef} />
    </>
  )
}
