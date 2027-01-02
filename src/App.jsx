import { useCallback, useEffect, useRef, useState } from 'react'
import Scene from './components/Scene.jsx'
import Loader from './components/Loader.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Industries from './components/Industries.jsx'
import Panel from './components/Panel.jsx'
import Split from './components/Split.jsx'
import Info from './components/Info.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import Progress from './components/Progress.jsx'
import { useStory } from './hooks/useStory.js'
import { chapters, topics } from './data/story.js'

export default function App() {
  const rootRef = useRef(null), trackRef = useRef(null), progressRef = useRef(null), worldRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [topic, setTopic] = useState(topics[0])
  const { past, ended, goTo } = useStory({ rootRef, trackRef, progressRef, worldRef })

  const onReady = useCallback(() => { if (document.getElementById(location.hash.slice(1)) || location.hash === '#industries') goTo(location.hash)(); setReady(true) }, [goTo])
  const onDone = useCallback(() => { document.body.classList.add('ready'); worldRef.current?.begin() }, [])
  useEffect(() => () => document.body.classList.remove('ready'), [])
  // opens the contact form with the right subject already chosen
  const ask = (about) => (e) => { setTopic(about); goTo('#contact')(e) }

  return (
    <>
      <Loader ready={ready} onDone={onDone} />
      <Scene worldRef={worldRef} onReady={onReady} />
      <Nav solid={past} goTo={goTo} />
      <main id="top" ref={rootRef}>
        <Hero goTo={goTo} ask={ask} />
        <Industries goTo={goTo} />
        {chapters.map((c) => (
          <Panel key={c.title} look={c.look} from={c.in} to={c.out}>
            <Split as="h2">{c.title}</Split>
            <p>{c.text}</p>
          </Panel>
        ))}
        <div id="track" ref={trackRef} aria-hidden="true" />
        <Info ask={ask} />
        <Contact topic={topic} setTopic={setTopic} />
      </main>
      <Footer goTo={goTo} />
      <Progress hidden={ended} pathRef={progressRef} />
    </>
  )
}

