// The live screens around each robot. Every job is a small drawing that depends only on the time `t`,
// painted on a canvas 320 x 200 units large. JOBS[k] lists the three jobs of robot k.
import { C } from '../lib/palette.js'
import { clamp, ss, lerp } from '../lib/math.js'

const INK = '#eef2fb', DIM = '#5b6580', CARD = '#232b42', BG = '#141a2b'
const box = (x, a, b, w, h, c, r = 5) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, Math.max(0, w), h, r); x.fill() }
const dot = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 6.2832); x.fill() }
const line = (x, pts, c, w = 3) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke() }
const tick = (x, a, b, c, z = 1) => line(x, [[a - 5 * z, b], [a - 1.5 * z, b + 4 * z], [a + 6 * z, b - 5 * z]], c, 3 * z)
const say = (x, text, a, b, c = INK, size = 13, align = 'left') => { x.fillStyle = c; x.font = `600 ${size}px "Onest Variable",sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(text, a, b) }
const loop = (t, length) => (t % length) / length

/* researcher */
const trend = (i) => 150 - i * 3.1 - Math.sin(i * 0.9) * 13 - Math.sin(i * 0.37 + 1) * 16
const market = (x, t) => {
  const u = loop(t, 7), n = clamp(u * 1.35) * 25, pts = []
  for (let j = 0; j < 4; j++) box(x, 20, 62 + j * 32, 280, 1, '#2b3450', 0)
  for (let i = 0; i <= n; i += 0.25) pts.push([22 + i * 11, trend(i)])
  for (let i = 0; i < Math.floor(n); i += 2) box(x, 20 + i * 11, 184 - (186 - trend(i)) * 0.3, 12, (186 - trend(i)) * 0.3, '#2c4a5c', 2)
  line(x, pts, C.aqua, 4); const e = pts[pts.length - 1]; dot(x, e[0], e[1], 12, C.aqua + '44'); dot(x, e[0], e[1], 6, C.yellow)
}
const reading = (x, t) => {
  const y = 46 + loop(t, 5) * 142
  box(x, 20, 42, 176, 150, '#e9edf7', 6)
  for (let i = 0; i < 9; i++) { const b = 54 + i * 15, hit = i % 3 === 1; if (hit && y > b) box(x, 28, b - 4, 130, 13, C.yellow, 3); box(x, 32, b, i % 4 === 3 ? 90 : 148 - ((i * 37) % 30), 5, hit && y > b ? '#4a3b00' : '#a7b0c6', 2) }
  box(x, 20, y - 2, 176, 4, C.coral, 2)
  for (let i = 0; i < 3; i++) { const on = ss(0, 10, y - (69 + i * 45)); x.globalAlpha = on; box(x, 212 + (1 - on) * 20, 46 + i * 48, 90, 38, CARD); box(x, 220 + (1 - on) * 20, 55 + i * 48, 50, 6, C.yellow, 3); box(x, 220 + (1 - on) * 20, 67 + i * 48, 72, 5, DIM, 2); x.globalAlpha = 1 }
}
const facts = (x, t) => {
  const n = loop(t, 7) * 6.6
  for (let i = 0; i < 5; i++) {
    const b = 42 + i * 31, d = clamp((n - i) * 1.6), bad = i === 3
    box(x, 20, b, 280, 25, CARD); box(x, 32, b + 10, lerp(40, 150 - ((i * 43) % 50), 1), 5, d >= 1 ? INK : DIM, 2)
    if (d > 0 && d < 1) { x.strokeStyle = C.sky; x.lineWidth = 3; x.beginPath(); x.arc(282, b + 12.5, 7, t * 7, t * 7 + 4); x.stroke() }
    if (d >= 1) { if (bad) { line(x, [[277, b + 8], [287, b + 18]], C.coral); line(x, [[287, b + 8], [277, b + 18]], C.coral) } else tick(x, 282, b + 13, C.aqua) }
  }
}

/* designer */
const parts = [[20, 42, 280, 20, C.indigo], [20, 70, 134, 84, C.pink], [164, 70, 136, 24, C.sky], [164, 102, 136, 22, C.sky], [164, 132, 64, 22, C.yellow], [20, 162, 280, 28, C.aqua]]
const layout = (x, t) => {
  const u = loop(t, 7), out = 1 - ss(0.9, 1, u)
  box(x, 14, 36, 292, 160, '#e9edf7', 7)
  parts.forEach(([a, b, w, h, c], i) => { const k = ss(0.05 + i * 0.09, 0.2 + i * 0.09, u) * out; x.save(); x.translate(lerp(160 + Math.sin(i * 2.4) * 95, a + w / 2, k), lerp(116 + Math.cos(i * 1.9) * 45, b + h / 2, k)); x.rotate((1 - k) * Math.sin(i * 3.3)); x.scale(lerp(0.55, 1, k), lerp(0.7, 1, k)); box(x, -w / 2, -h / 2, w, h, c); x.restore() })
  const i = Math.min(5, Math.floor(u * 11)), [a, b, w, h] = parts[i]; x.fillStyle = '#10131c'; x.beginPath(); const cx = a + w / 2, cy = b + h / 2; x.moveTo(cx, cy); x.lineTo(cx + 15, cy + 15); x.lineTo(cx + 6, cy + 16); x.lineTo(cx + 1, cy + 23); x.fill()
}
const wheel = [C.coral, C.aqua, C.violet, C.yellow, C.sky, C.pink, C.green, C.indigo]
const colours = (x, t) => {
  const pick = Math.floor(t / 0.9) % 8
  for (let i = 0; i < 90; i++) { const a = i * 2.39996 + t * 0.15, r = Math.sqrt(i) * 7.6; dot(x, 96 + Math.cos(a) * r, 116 + Math.sin(a) * r, 2 + r * 0.045, wheel[i % 8]) }
  wheel.forEach((c, i) => { const s = i === pick ? 4 : 0; box(x, 194 + (i % 2) * 54 - s, 42 + Math.floor(i / 2) * 38 - s, 46 + s * 2, 31 + s * 2, c, 7); if (s) { x.strokeStyle = INK; x.lineWidth = 2.5; x.stroke() } })
}
const logo = (x, t) => {
  const u = clamp(loop(t, 6) * 1.25), p = (a) => [160 + Math.cos(a) * 108, 116 + Math.sin(a * 2) * 50], pts = []
  for (let i = 0; i <= 90; i++) if (i % 2 && i < 90) line(x, [p((i / 90) * 6.2832), p(((i + 1) / 90) * 6.2832)], '#39435f', 2)
  for (let a = 0; a <= u * 6.2832 + 0.01; a += 0.06) pts.push(p(a))
  if (pts.length > 1) line(x, pts, C.pink, 12)
  const a = u * 6.2832, e = p(a), d = [-Math.sin(a) * 34, Math.cos(a * 2) * 30]
  line(x, [[e[0] - d[0], e[1] - d[1]], [e[0] + d[0], e[1] + d[1]]], C.yellow, 2); for (const s of [-1, 1]) dot(x, e[0] + d[0] * s, e[1] + d[1] * s, 4.5, C.yellow); box(x, e[0] - 6, e[1] - 6, 12, 12, '#fff', 2)
}

/* engineer */
const code = (x, t) => {
  const rows = [[0, 3, 5, 2], [1, 4, 3], [1, 2, 6, 3], [2, 5, 4], [2, 3, 2, 5], [1, 2], [0, 4, 6], [1, 5, 3, 3]], tint = [C.pink, C.sky, C.yellow, C.aqua]
  let left = loop(t, 8) * 78
  rows.forEach(([pad, ...words], i) => {
    const b = 46 + i * 18.5; say(x, String(i + 1), 26, b + 4, DIM, 10, 'center'); let a = 42 + pad * 16
    words.forEach((w, j) => { const k = clamp(left / w); if (left > 0) box(x, a, b, w * 11 * k, 8, tint[(i + j) % 4], 3); if (left > 0 && left <= w && Math.sin(t * 9) > -0.3) box(x, a + w * 11 * k + 3, b - 3, 3, 14, INK, 1); left -= w; a += w * 11 + 9 })
  })
}
const tests = (x, t) => {
  const n = loop(t, 6) * 48
  for (let i = 0; i < 40; i++) { const a = 22 + (i % 10) * 28, b = 44 + Math.floor(i / 10) * 28, d = clamp(n - i); box(x, a, b, 23, 23, d >= 1 ? C.green : d > 0 ? C.yellow : CARD); if (d >= 1) tick(x, a + 11, b + 12, '#10251a', 0.85) }
  box(x, 22, 168, 275, 12, CARD, 6); box(x, 22, 168, 275 * clamp(n / 40), 12, C.green, 6)
}
const launch = (x, t) => {
  const u = loop(t, 6) * 1.15
  ;['Build', 'Test', 'Live'].forEach((name, i) => {
    const a = 56 + i * 104, d = clamp((u - i * 0.3) / 0.24)
    if (i < 2) { box(x, a + 26, 77, 52, 6, CARD, 3); box(x, a + 26, 77, 52 * clamp((u - i * 0.3 - 0.22) / 0.1), 6, C.sky, 3) }
    dot(x, a, 80, 24, CARD); x.strokeStyle = d >= 1 ? C.green : C.sky; x.lineWidth = 5; x.beginPath(); x.arc(a, 80, 24, -1.57, -1.57 + d * 6.2832); if (d > 0) x.stroke()
    if (d >= 1) tick(x, a, 81, C.green, 1.5); say(x, name, a, 120, d > 0 ? INK : DIM, 14, 'center')
  })
  for (let i = 0; i < 3; i++) { box(x, 32 + i * 88, 142, 80, 42, CARD); for (let j = 0; j < 2; j++) { box(x, 41 + i * 88, 152 + j * 15, 42, 6, DIM, 3); dot(x, 98 + i * 88, 155 + j * 15, 4, u > 0.84 ? C.green : Math.sin(t * 6 + i * 2 + j) > 0 ? C.yellow : DIM) } }
}

/* team lead */
const plan = (x, t) => {
  const u = loop(t, 8)
  ;['To do', 'Doing', 'Done'].forEach((n, i) => { box(x, 16 + i * 98, 38, 92, 156, '#1c2338', 7); say(x, n, 26 + i * 98, 50, DIM, 11) })
  for (let i = 0; i < 4; i++) {
    const a = ss(0.02 + i * 0.13, 0.12 + i * 0.13, u), b = ss(0.3 + i * 0.15, 0.4 + i * 0.15, u), y = 62 + i * 33
    box(x, 22 + (a + b) * 98, y - Math.sin(a * Math.PI) * 6 - Math.sin(b * Math.PI) * 6, 80, 27, CARD); const z = 22 + (a + b) * 98
    box(x, z, y - Math.sin(a * Math.PI) * 6 - Math.sin(b * Math.PI) * 6, 5, 27, [C.yellow, C.aqua, C.pink, C.sky][i], 2); box(x, z + 13, y + 8, 40, 5, INK, 2); if (b >= 1) tick(x, z + 66, y + 13, C.green, 0.9); else box(x, z + 13, y + 17, 26, 4, DIM, 2)
  }
}
const team = (x, t) => {
  const at = [[160, 66, C.yellow], [66, 158, C.aqua], [160, 158, C.pink], [254, 158, C.sky]]
  for (let i = 1; i < 4; i++) { line(x, [at[0], at[i]], '#39435f', 3); for (const s of [0, 0.5]) { const u = loop(t + i * 0.5 + s * 2, 2), v = i % 2 ? u : 1 - u; dot(x, lerp(at[0][0], at[i][0], v), lerp(at[0][1], at[i][1], v), 4.5, at[i][2]) } }
  at.forEach(([a, b, c], i) => { const r = 1 + Math.sin(t * 3 + i * 1.5) * 0.05; box(x, a - 23 * r, b - 18 * r, 46 * r, 36 * r, c, 6); for (const s of [-1, 1]) box(x, a + s * 9 - 3, b - 7, 6, 11, '#10131c', 1) })
}
const timeline = (x, t) => {
  const u = loop(t, 7), now = 26 + clamp(u * 1.12) * 270
  ;[[0, 90, C.aqua], [50, 110, C.pink], [110, 120, C.sky], [60, 60, C.violet], [200, 68, C.yellow]].forEach(([a, w, c], i) => { const b = 46 + i * 29; box(x, 26 + a, b, w, 18, CARD, 6); box(x, 26 + a, b, clamp(now - 26 - a, 0, w), 18, c, 6) })
  box(x, now - 1.5, 38, 3, 152, INK, 1); dot(x, now, 38, 5, INK)
}

// order: team lead, engineer, designer, researcher
export const JOBS = [
  [['Plan', plan], ['Team', team], ['Timeline', timeline]],
  [['Code', code], ['Tests', tests], ['Launch', launch]],
  [['Page layout', layout], ['Colours', colours], ['Logo', logo]],
  [['Market data', market], ['Reading', reading], ['Fact check', facts]],
]

export function paint(x, [name, draw], t, tint, active) {
  x.fillStyle = BG; x.fillRect(0, 0, 320, 200); x.fillStyle = active ? tint : CARD; x.fillRect(0, 0, 320, 28)
  say(x, name, 14, 15, active ? '#10131c' : INK, 15); dot(x, 302, 14, 5, active ? '#10131c' : tint)
  draw(x, t)
}
