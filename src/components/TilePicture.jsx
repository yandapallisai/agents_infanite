import { useEffect, useRef, useState } from 'react'

const X = 12, Y = 7

// A picture cut into small tiles that turn into place, from one corner to the other, when it comes into view.
export default function TilePicture({ src, alt, first }) {
  const ref = useRef(null), [seen, setSeen] = useState(false), [full, setFull] = useState()
  useEffect(() => {
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setFull(`url("${new URL(src, location.href)}")`) /* a relative address would be looked up next to the stylesheet */; setSeen(true); view.disconnect() } }, { threshold: 0.25 })
    view.observe(ref.current); return () => view.disconnect()
  }, [src])
  return (
    <div ref={ref} className={`tiles ${seen ? 'seen' : ''}`} style={{ '--src': full, '--x': X, '--y': Y }}>
      {Array.from({ length: X * Y }, (_, i) => {
        const x = i % X, y = Math.floor(i / X), r = Math.sin(i * 127.1) * 0.5 + 0.5
        return <i key={i} aria-hidden="true" style={{ backgroundPosition: `${(x / (X - 1)) * 100}% ${(y / (Y - 1)) * 100}%`, '--d': `${((x + y) * 55 + r * 260).toFixed(0)}ms`, '--tx': `${((r - 0.5) * 160).toFixed(0)}px`, '--ty': `${(60 + r * 90).toFixed(0)}px`, '--r': `${r > 0.5 ? 180 : -180}deg` }} />
      })}
      <img src={src} alt={alt} width="1200" height="672" loading={first ? 'eager' : 'lazy'} />
    </div>
  )
}
