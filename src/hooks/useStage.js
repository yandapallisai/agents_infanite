import { useEffect, useState } from 'react'
import { createPortrait } from '../three/portrait.js'
import { clamp, lerp, ss } from '../lib/math.js'
import { TIMES } from '../data/about.js'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

// One clock runs the whole opening: particles, certificates and logos. It waits while the stage is off screen.
export function useStage({ stageRef, canvasRef, figureRef, listRef }) {
  const [shown, setShown] = useState({ certificate: -1, logo: -1 })

  useEffect(() => {
    const stage = stageRef.current, items = [...listRef.current.children], c = { t: calm ? TIMES.settled + 1 : 0 }
    let world, live = true, raf = 0, last = 0, seen = true, path = [], now = { certificate: -1, logo: -1 }
    const measure = () => {
      const s = stage.getBoundingClientRect(), f = figureRef.current.getBoundingClientRect(); world?.resize(s, f)
      const list = listRef.current.getBoundingClientRect()
      path = items.map((li) => [f.left + f.width / 2 - list.left - li.offsetLeft - li.offsetWidth / 2, f.top + f.height * 0.4 - list.top - li.offsetTop - li.offsetHeight / 2])
    }
    // every certificate flies out of the portrait, turns like a coin and lands in its place
    const certify = (t) => {
      let current = -1
      const turn = Math.floor((t - TIMES.settled) / TIMES.spotlight), part = ((t - TIMES.settled) % TIMES.spotlight) / TIMES.spotlight
      items.forEach((li, i) => {
        const k = clamp((t - TIMES.certificates - i * TIMES.certificateEvery) / 1.15), e = 1 - Math.pow(1 - k, 4), [x, y] = path[i]
        const up = turn >= 0 && turn % items.length === i ? ss(0, 0.16, part) * (1 - ss(0.84, 1, part)) : 0
        li.style.opacity = clamp(k * 5)
        li.style.transform = `translate(${(x * (1 - e)).toFixed(1)}px,${(y * (1 - e) - up * 8).toFixed(1)}px) scale(${(lerp(2.3, 1, e) + up * 0.16).toFixed(3)}) rotateY(${((1 - e) * 540 + up * 360 * (calm ? 0 : 1)).toFixed(1)}deg)`
        li.style.zIndex = k > 0 && k < 1 ? 2 : up > 0 ? 1 : 0
        if ((k > 0 && turn < 0) || up > 0) current = i
      })
      return current
    }
    const tick = (ms) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.3, Math.max(0, ms - last) / 1000); last = ms // real time, so the sequence lasts as long on a slow device
      if (!seen) return
      if (!calm) c.t += dt
      const next = { certificate: certify(c.t), logo: world.frame(c.t, dt) }
      if (next.certificate !== now.certificate || next.logo !== now.logo) { now = next; setShown(next) }
    }
    const start = () => { measure(); certify(c.t); document.body.classList.add('ready'); last = performance.now(); raf = requestAnimationFrame(tick) }
    const fonts = Promise.all([document.fonts.load('600 40px "Unbounded Variable"'), document.fonts.load('400 17px "Onest Variable"')]).catch(() => {})
    fonts.then(() => createPortrait(canvasRef.current, { base: import.meta.env.BASE_URL, box: figureRef.current.getBoundingClientRect() })).then((w) => { if (!live) { w.dispose(); return } world = w; start() })
      .catch((e) => { if (!live) return; console.warn('The particle portrait is unavailable, showing the photo.', e); stage.classList.add('plain'); document.body.classList.add('ready') })

    const move = (e) => { if (e.pointerType === 'touch') return; const s = stage.getBoundingClientRect(); world?.pointer(e.clientX - s.left, e.clientY - s.top) }, leave = () => world?.leave()
    if (!calm) { stage.addEventListener('pointermove', move); stage.addEventListener('pointerleave', leave) }
    const sizes = new ResizeObserver(() => { if (world) measure() }); sizes.observe(stage)
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); view.observe(stage)
    return () => { live = false; cancelAnimationFrame(raf); sizes.disconnect(); view.disconnect(); stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerleave', leave); world?.dispose(); document.body.classList.remove('ready') }
  }, [stageRef, canvasRef, figureRef, listRef])

  return shown
}
