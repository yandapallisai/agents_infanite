const d = Array.from({ length: 73 }, (_, i) => {
  const t = (i / 72) * 2 * Math.PI + Math.PI / 2
  return `${i ? 'L' : 'M'}${(48 * Math.cos(t)).toFixed(1)} ${(-21 * Math.sin(2 * t)).toFixed(1)}`
}).join('')

export default function Progress({ hidden, pathRef }) {
  return (
    <svg id="prog" className={hidden ? 'off' : ''} viewBox="-54 -27 108 54" aria-hidden="true">
      <path className="t" d={d} /><path className="f" ref={pathRef} d={d} pathLength="1" />
    </svg>
  )
}
