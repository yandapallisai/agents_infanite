import { useEffect, useRef, useState } from 'react'

const X = 12, Y = 7

// A picture cut into small tiles that turn into place, from one corner to the other, when it comes into view.
export default function TilePicture({ src, alt }) {
  const ref = useRef(null), [seen, setSeen] = useState(false)
  useEffect(() => {
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); view.disconnect() } }, { threshold: 0.25 })
    view.observe(ref.current); return () => view.disconnect()
  }, [])
  return (
    <div ref={ref} className={`tiles ${seen ? 'seen' : ''}`} role="img" aria-label={alt} style={{ '--src': `url("${new URL(src, location.href)}")` /* full address: a relative one would be looked up next to the stylesheet */, '--x': X, '--y': Y }}>
      {Array.from({ length: X * Y }, (_, i) => {
        const x = i % X, y = Math.floor(i / X), r = Math.sin(i * 127.1) * 0.5 + 0.5
        return <i key={i} style={{ backgroundPosition: `${(x / (X - 1)) * 100}% ${(y / (Y - 1)) * 100}%`, '--d': `${((x + y) * 55 + r * 260).toFixed(0)}ms`, '--tx': `${((r - 0.5) * 160).toFixed(0)}px`, '--ty': `${(60 + r * 90).toFixed(0)}px`, '--r': `${r > 0.5 ? 180 : -180}deg` }} />
      })}
    </div>
  )
}
