import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { clamp, lerp } from '../lib/math.js'
import { SCROLL_END, industryAt, industryTime, toScroll, toStory } from '../data/story.js'

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// One loop drives everything. Values that change every frame go straight to the DOM and to Three.js;
// React state only holds what changes now and then (whether the story is over).
export function useStory({ rootRef, trackRef, progressRef, worldRef }) {
  const [past, setPast] = useState(false)
  const [ended, setEnded] = useState(false)
  const scroller = useRef({ unit: 1, lenis: null })

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const box = scroller.current
    const lenis = box.lenis = calm ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 })
    const measure = () => { box.unit = (trackRef.current.offsetHeight - innerHeight) / SCROLL_END }
    measure(); addEventListener('resize', measure)
    const panels = [...rootRef.current.querySelectorAll('.panel')].map((el) => ({ el, i: el.dataset.in.split(',').map(Number), o: el.dataset.out.split(',').map(Number), steps: [...el.querySelectorAll('[data-steps]>li')] }))
    const contact = rootRef.current.querySelector('#contact'), wide = matchMedia('(min-width:801px) and (min-aspect-ratio:1/1)')
    let r = scrollY / box.unit, s = toStory(r), last = performance.now(), raf = 0
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now
      lenis?.raf(now)
      const goal = clamp(scrollY / box.unit, 0, SCROLL_END)
      r = calm ? goal : lerp(r, goal, 1 - Math.exp(-dt * 9))
      s = toStory(r)
      const over = scrollY >= trackRef.current.offsetHeight // the information covers the scenes
      for (const p of panels) {
        const a = clamp((s - p.i[0]) / (p.i[1] - p.i[0])), q = clamp((s - p.o[0]) / (p.o[1] - p.o[0])), on = a > 0 && q < 1 && !over
        if (on !== p.on) { p.on = on; p.el.classList.toggle('on', on) }
        if (on && (a !== p.a || q !== p.q)) { p.a = a; p.q = q; p.el.style.setProperty('--p', a.toFixed(4)); p.el.style.setProperty('--q', q.toFixed(4)) }
        if (on && p.steps.length) { const k = industryAt(s); if (k !== p.k) { p.k = k; p.steps.forEach((li, i) => { li.classList.toggle('now', i === k); li.firstChild.setAttribute('aria-current', i === k) }) } }
      }
      if (progressRef.current) progressRef.current.style.strokeDashoffset = 1 - r / SCROLL_END
      setEnded(scrollY > box.unit * SCROLL_END + 20) // same value: React skips the render
      setPast(scrollY > box.unit * SCROLL_END + innerHeight - 90)
// the 3D rests while the information covers it; on wide screens the robot returns beside the contact form
      if (!over) worldRef.current?.frame(s, now / 1000, dt)
      else if (wide.matches && contact.getBoundingClientRect().top < innerHeight) worldRef.current?.frame(0, now / 1000, dt)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', measure); lenis?.destroy(); box.lenis = null; panels.forEach((p) => p.el.classList.remove('on')) }
  }, [rootRef, trackRef, progressRef, worldRef])

  // `to` is a time in the 3D scenes or a selector of a section below them
  const goTo = useCallback((to) => (e) => {
    e?.preventDefault()
    const { unit, lenis } = scroller.current
    if (to === '#top') to = 0
    if (to === '#industries') to = industryTime(0)
    const y = typeof to === 'string' ? document.querySelector(to).getBoundingClientRect().top + scrollY : toScroll(to) * unit
    if (!e) { scrollTo(0, y); lenis?.scrollTo(y, { immediate: true }) } // arriving from another page: no long ride
    else if (lenis) lenis.scrollTo(y, { duration: clamp(Math.abs(y - scrollY) / unit * 0.7, 1.1, 4.5), easing: ease })
    else scrollTo(0, y)
  }, [])

  return { past, ended, goTo }
}
