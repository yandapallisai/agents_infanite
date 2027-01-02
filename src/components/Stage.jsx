import { useRef } from 'react'
import Split from './Split.jsx'
import { useStage } from '../hooks/useStage.js'
import { certificates, challenge, logos } from '../data/about.js'
import { founder } from '../data/story.js'

const pic = (file) => `${import.meta.env.BASE_URL}about/${file}.webp`

// The first screen of the About page: name, particle portrait, certificates and the logos around the portrait.
export default function Stage() {
  const stageRef = useRef(null), canvasRef = useRef(null), figureRef = useRef(null), listRef = useRef(null)
  const shown = useStage({ stageRef, canvasRef, figureRef, listRef })
  return (
    <section id="stage" ref={stageRef}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="who">
        <Split as="h1">{founder.name}</Split>
        <p className="role">{founder.role}</p>
        <p className="line">{founder.line}</p>
      </div>
      <div className="figure" ref={figureRef}><img src={pic('portrait')} alt="Portrait of Vamsi Kethu" width="330" height="330" /></div>
      <p className="tag" aria-hidden="true">{shown.logo >= 0 && <span key={shown.logo}><b>{logos[shown.logo].name}</b>{challenge}</span>}</p>
      <div className="proof">
        <ul ref={listRef}>{certificates.map(({ file, name }) => <li key={file}><img src={pic(file)} alt={name} width="160" height="160" /></li>)}</ul>
        <p className="caption" aria-hidden="true">{shown.certificate >= 0 && <span key={shown.certificate}>{certificates[shown.certificate].name}</span>}</p>
      </div>
      <p className="sr">{challenge} badges: {logos.map((l) => l.name).join(', ')}.</p>
    </section>
  )
}
