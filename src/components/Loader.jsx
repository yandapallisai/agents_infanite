import { useEffect, useState } from 'react'

export default function Loader({ ready, onDone }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= 100) { onDone(); return }
    const id = setTimeout(() => setN((v) => Math.min(ready ? 100 : 60, v + 4)), 16)
    return () => clearTimeout(id)
  }, [n, ready, onDone])
  return (
    <div id="load" className={n >= 100 ? 'done' : ''} role="status" aria-label="Loading">
      <img src={`${import.meta.env.BASE_URL}logo.webp`} alt="" width="400" height="130" /><i style={{ transform: `scaleX(${n / 100})` }} />
    </div>
  )
}
