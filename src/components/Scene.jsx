import { useEffect, useRef } from 'react'
import { createWorld } from '../three/world.js'
import { calm } from '../hooks/useStory.js'

// Mounts the Three.js world on a canvas and cleans it up with the component.
export default function Scene({ worldRef, onReady }) {
  const canvas = useRef(null)
  useEffect(() => {
    let live = true, world
    const fonts = Promise.all([document.fonts.load('600 40px "Unbounded Variable"'), document.fonts.load('400 17px "Onest Variable"')]).catch(() => {})
    try { world = worldRef.current = createWorld(canvas.current, { calm }) } catch (e) { console.warn('3D is unavailable, showing the text only.', e) }
    fonts.then(() => world?.ready()).then(() => { if (live) onReady() })
    return () => { live = false; worldRef.current = null; world?.dispose() }
  }, [worldRef, onReady])
  return <canvas id="gl" ref={canvas} aria-hidden="true" />
}
