// The hero: a TV-headed agent. Its screen is a second, live 3D scene where several agents do different jobs at once.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { clamp, ss, lerp, back } from '../lib/math.js'
import { industryAt } from '../data/story.js'
import { C, TV } from './config.js'
import { tone } from '../lib/palette.js'
import { makePerson } from './person.js'
import { gloveGeometry, makeRobot, robotMaterials, rbox, tube, ring, fin, merge } from './robots.js'

const UP = new THREE.Vector3(0, 1, 0)
const mat = (color, roughness = 0.5) => new THREE.MeshStandardMaterial({ color, roughness })
const mesh = (geo, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o }

export function makeTv({ scene, environment, small }) {
  /* ---------- the show inside the screen ---------- */
  const show = new THREE.Scene(); show.environment = environment; show.environmentIntensity = 0.7
  const lamp = new THREE.DirectionalLight('#fff4e2', 2.2); lamp.position.set(-3, 5, 6); show.add(lamp)
  const cam = new THREE.PerspectiveCamera(30, TV.w / TV.h, 0.1, 30); cam.position.z = 7
  const rt = new THREE.WebGLRenderTarget(small ? 768 : 1280, Math.round((small ? 768 : 1280) * TV.h / TV.w), { type: THREE.HalfFloatType, samples: 4 })
  show.background = new THREE.Color(tone(2, 0.21, 0.04))
  // one workshop with two floors; every corner has its own job going on
  const rooms = [[-1.5, 0.98], [1.5, 0.98], [-1.5, -0.86], [1.5, -0.86]].map(([x, y]) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.scale.setScalar(0.72); show.add(g); return g })
  const ball = new THREE.SphereGeometry(1, 28, 20), rod = new THREE.CylinderGeometry(1, 1, 1, 10), glove = gloveGeometry()
  const dark = mat('#0a1020', 0.1), white = mat('#ffffff'), grip = mat('#39404d')
  const d = new THREE.Vector3(), sh = new THREE.Vector3(), v = new THREE.Vector3()

  // a small robot; reach(j, x, y, z) puts a hand anywhere in its room
  const agent = (color, room, size = 0.36) => {
    const g = new THREE.Group(), k = size * 2.05, bot = makeRobot({ color, pool: 'tv' }); room.add(g); bot.root.scale.setScalar(k); g.add(bot.root)
    const m = robotMaterials(color, undefined, 'tv')
    const arms = [0, 1].map(() => ({ rod: mesh(rod, m.shell, room), hand: mesh(glove, grip, room) }))
    const reach = (j, x, y, z) => {
      const s = j ? 1 : -1, a = arms[j]
      sh.set(g.position.x + s * 0.25 * k, g.position.y - 0.12 * k, g.position.z + 0.03)
      a.hand.position.set(x, y, z); d.copy(a.hand.position).sub(sh); const l = Math.max(0.01, d.length())
      a.rod.position.copy(sh).add(a.hand.position).multiplyScalar(0.5); a.rod.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); a.rod.scale.set(0.055, l, 0.055)
      a.hand.rotation.set(-0.6, -s * 0.5, 0); a.hand.scale.setScalar(1.15)
    }
    return { g, eyes: [bot.eyes], head: bot.head, reach }
  }
  const agents = []
  const add = (...a) => { const b = agent(...a); agents.push(b); return b }

  const glow = new THREE.MeshBasicMaterial({ color: C.aqua }), warm = new THREE.MeshBasicMaterial({ color: '#ffd98a' })
  const steel = mat(tone(2, 0.5, 0.06), 0.4), wall = mat(tone(2, 0.3, 0.06), 0.9)
  for (const x of [-1.75, 1.75]) mesh(rbox(2.75, 0.1, 1.5, 0.04), steel, show, x, 0.03, -0.1) // upper floor, open in the middle
  mesh(rbox(7, 0.2, 2, 0.04), steel, show, 0, -1.87, 0)
  for (const [x, y] of [[-1.6, 1.05], [1.6, 1.05], [-1.6, -0.85], [1.6, -0.85]]) mesh(rbox(2.5, 1.5, 0.1, 0.05), wall, show, x, y, -1.1)
  for (const x of [-1.5, 1.5]) for (const y of [1.86, -0.05]) mesh(rbox(1.3, 0.04, 0.12, 0.015), warm, show, x, y, -0.3)
  const FL = -1.25 // floor height inside a room

  /* learning: every round is quicker than the last, and one more light comes on */
  const PACE = [1, 0.86, 0.74, 0.64, 0.56]
  const round = (t, base) => { // -> level reached and progress 0..1 through the current round
    for (let k = 0; k < PACE.length - 1; k++) { const d = base * PACE[k]; if (t < d) return [k, t / d]; t -= d }
    const d = base * PACE[4]; return [4 + Math.min(1, Math.floor(t / d)), (t / d) % 1]
  }
  const names = ['Banking', 'Healthcare', 'Retail', 'Security'], unlit = mat('#4a4460', 0.8)
  const lights = rooms.map((room, i) => {
    if (!small) { // too tiny to read on phones
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace
      const draw = () => { const c = cv.getContext('2d'); c.clearRect(0, 0, 512, 96); c.font = '700 70px "Onest Variable", sans-serif'; c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText(names[i], 4, 50); tex.needsUpdate = true }
      draw(); document.fonts.ready.then(draw)
      mesh(new THREE.PlaneGeometry(1.55, 0.29), new THREE.MeshBasicMaterial({ map: tex, transparent: true }), room, -0.92, 1.02, -0.7)
    }
    return PACE.map((_, n) => mesh(rbox(0.13, 0.13, 0.05, 0.02), unlit, room, 0.78 + n * 0.2, 1.02, -0.7))
  })
  const learn = (i, level) => lights[i].forEach((m, n) => { m.material = n < level ? glow : unlit })
  const red = new THREE.MeshBasicMaterial({ color: C.coral })
  const panel = (room, w, h, x, y, z = -0.45) => { mesh(rbox(w + 0.1, h + 0.1, 0.08, 0.04), steel, room, x, y, z - 0.03); return mesh(rbox(w, h, 0.08, 0.04), dark, room, x, y, z) }
  const makeTick = (parent, k = 1) => { const g = new THREE.Group(); parent.add(g); mesh(rbox(0.09 * k, 0.22 * k, 0.06, 0.03), glow, g, -0.1 * k, -0.03 * k).rotation.z = 0.8; mesh(rbox(0.09 * k, 0.42 * k, 0.06, 0.03), glow, g, 0.09 * k, 0.04 * k).rotation.z = -0.65; return g }
  const size = (o, k) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.001, k)) }

  /* banking: payments pass a scanner; the agent pulls out the fake one */
  const banker = add(C.sky, rooms[0], 0.5)
  mesh(rbox(4.6, 0.24, 0.8, 0.06), mat(tone(2, 0.4, 0.07)), rooms[0], -0.7, -1.1, 0.25)
  for (const s of [-1, 1]) mesh(rbox(0.09, 0.95, 0.12, 0.03), steel, rooms[0], -0.95, -0.55, 0.25 + s * 0.38)
  mesh(rbox(0.16, 0.12, 0.95, 0.04), steel, rooms[0], -0.95, -0.05, 0.25)
  const beam = mesh(rbox(0.05, 0.7, 0.6, 0.02), glow, rooms[0], -0.95, -0.5, 0.2); beam.scale.x = 0.4
  { const g = new THREE.Group(); g.position.set(1.42, -0.62, -0.1); rooms[0].add(g) // the bank
    const roof = new THREE.Shape(); roof.moveTo(-0.52, 0); roof.lineTo(0.52, 0); roof.lineTo(0, 0.32); roof.closePath()
    mesh(new THREE.ExtrudeGeometry(roof, { depth: 0.4, bevelEnabled: false }), white, g, 0, 0.3, -0.2); mesh(rbox(1, 0.12, 0.5, 0.03), white, g, 0, -0.42, 0); mesh(rbox(0.8, 0.7, 0.2, 0.03), steel, g, 0, -0.03, -0.1)
    for (const x of [-0.33, 0, 0.33]) mesh(rbox(0.12, 0.66, 0.12, 0.03), white, g, x, -0.03, 0.12) }
  const cards = [C.aqua, C.pearl, C.coral, C.aqua].map((c, i) => {
    const g = new THREE.Group(); rooms[0].add(g); mesh(rbox(0.56, 0.36, 0.05, 0.024), mat(c, 0.35), g); mesh(rbox(0.12, 0.09, 0.03, 0.012), mat(C.yellow, 0.3), g, -0.16, 0.03, 0.025); mesh(rbox(0.4, 0.03, 0.02, 0.009), dark, g, -0.02, -0.1, 0.025)
    if (i !== 2) g.userData.ok = makeTick(g, 0.6), g.userData.ok.position.set(0.14, 0.03, 0.06)
    return g
  })
  const cross = new THREE.Group(); rooms[0].add(cross); for (const s of [-1, 1]) mesh(rbox(0.13, 0.85, 0.06, 0.03), red, cross).rotation.z = s * 0.78
  const bank = (time, q) => {
    const alarm = q > 0.46 && q < 0.56, lift = ss(0.62, 0.74, q); let fake
    banker.g.position.set(0.12, -0.12 + Math.sin(time * 3) * 0.03, -0.3)
    cards.forEach((g, i) => {
      const a = q * 1.75 - i * 0.25, x = lerp(-2.9, 1.42, clamp(a))
      g.position.set(x, -0.76, 0.25); size(g, ss(0, 0.05, a) * (1 - ss(0.9, 1, a)))
      if (g.userData.ok) size(g.userData.ok, back((a - 0.5) / 0.1))
      else if (a > 0) { fake = g; g.position.x = Math.min(x, 0.12); g.position.y = lerp(-0.76, 0.58, lift); g.position.z = 0.25 + Math.sin(lift * Math.PI) * 0.3 + lift * 0.4; size(g, ss(0, 0.05, a) * (1 - ss(0.9, 0.96, q))) }
    })
    beam.material = alarm ? red : glow
    size(cross, back((q - 0.75) / 0.05) * (1 - ss(0.9, 0.96, q)) * 0.8); cross.position.set(0.12, 0.58, 0.75)
    const hold = fake && q > 0.6 && q < 0.95
    for (const j of [0, 1]) { const s = j ? 1 : -1; hold ? banker.reach(j, 0.12 + s * 0.32, fake.position.y, fake.position.z + 0.02) : banker.reach(j, 0.12 + s * 0.42, -0.5 + Math.sin(time * 6 + j) * 0.05, 0.3) }
    banker.head.rotation.set(hold ? -0.25 : 0.25, hold ? 0 : -0.45, 0)
  }

  /* healthcare: the agent scans, finds the problem and shows the doctor, who decides */
  const medic = add(C.aqua, rooms[1], 0.46), doctor = makePerson({ top: C.pearl, legs: C.pearl, skin: '#c98b5b', hair: '#22161a' })
  doctor.root.position.set(1.35, FL, 0.1); doctor.root.scale.setScalar(1.1); doctor.root.rotation.y = -0.85; rooms[1].add(doctor.root)
  panel(rooms[1], 1.35, 1.7, -0.1, -0.12)
  const bodyMat = new THREE.MeshBasicMaterial({ color: tone(4, 0.55, 0.1) })
  for (const [r, l, x, y, a] of [[0.17, 0.001, 0, 0.5, 0], [0.24, 0.32, 0, 0.0, 0], [0.075, 0.42, -0.36, 0.0, -0.25], [0.075, 0.42, 0.36, 0.0, 0.25], [0.095, 0.4, -0.13, -0.55, 0], [0.095, 0.4, 0.13, -0.55, 0]]) { const m = mesh(new THREE.CapsuleGeometry(r, l, 6, 18), bodyMat, rooms[1], -0.1 + x, -0.13 + y, -0.4); m.rotation.z = a; m.scale.z = 0.12 }
  const scan = mesh(rbox(1.25, 0.045, 0.05, 0.02), glow, rooms[1], -0.1, 0, -0.32), spot = mesh(ball, red, rooms[1], 0.0, 0.02, -0.32), halo = mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 32), red, rooms[1], 0.0, 0.02, -0.3)
  const plus = new THREE.Group(); rooms[1].add(plus); plus.position.set(0.0, 0.02, -0.18); mesh(rbox(0.42, 0.15, 0.06, 0.03), glow, plus); mesh(rbox(0.15, 0.42, 0.06, 0.03), glow, plus)
  const heal = (time, q) => {
    const y = lerp(0.62, -0.9, Math.abs(((q / 0.5) % 1) * 2 - 1)), found = ss(0.42, 0.48, q), fixed = back((q - 0.74) / 0.06) * (1 - ss(0.95, 1, q)), sick = found * (1 - ss(0.72, 0.76, q))
    scan.visible = q < 0.46; scan.position.y = y
    spot.visible = halo.visible = sick > 0.01; spot.scale.setScalar(Math.max(0.001, 0.09 * sick)); halo.scale.setScalar(Math.max(0.001, sick * (1 + 0.25 * Math.sin(time * 8)))); size(plus, fixed)
    medic.g.position.set(-1.4, -0.12 + Math.sin(time * 2.4) * 0.04, 0.15); medic.g.rotation.y = 0.5
    q < 0.46 ? medic.reach(1, -0.72, y, 0.05) : medic.reach(1, lerp(-0.72, -0.24, found), lerp(y, 0.02, found), 0.05); medic.reach(0, -1.78, -0.5 + Math.sin(time * 4) * 0.03, 0.35)
    doctor.pose({ reach: ss(0.52, 0.6, q) * (1 - ss(0.8, 0.88, q)) * 0.75, look: -0.06 + Math.max(0, Math.sin((q - 0.6) * 50)) * 0.22 * ss(0.6, 0.62, q) * (1 - ss(0.72, 0.74, q)), time })
  }

  /* retail: the forecast rises, so the shelf is filled before it runs out */
  const clerk = add(C.pink, rooms[2], 0.46)
  panel(rooms[2], 1.15, 0.95, -1.3, 0.22)
  const bars = [0.2, 0.34, 0.5, 0.7].map((h, i) => { const g = new THREE.Group(); g.position.set(-1.68 + i * 0.25, -0.18, -0.38); rooms[2].add(g); mesh(rbox(0.16, h, 0.05, 0.02), i === 3 ? glow : bodyMat, g, 0, h / 2, 0); return g })
  const RACK = 1.12, slots = [0, 1, 2, 3, 4, 5].map((n) => [RACK - 0.42 + (n % 3) * 0.42, n < 3 ? -0.82 : -0.12, 0])
  for (const y of [-1.02, -0.32, 0.4]) mesh(rbox(1.5, 0.07, 0.62, 0.03), white, rooms[2], RACK, y, -0.05)
  for (const s of [-1, 1]) mesh(rbox(0.07, 1.6, 0.62, 0.03), white, rooms[2], RACK + s * 0.74, -0.42, -0.05)
  mesh(rbox(0.7, 0.42, 0.55, 0.05), mat('#d8a066'), rooms[2], -0.75, FL + 0.2, 0.25)
  const goods = [C.coral, C.yellow, C.violet, C.aqua, C.coral, C.yellow].map((c) => mesh(rbox(0.31, 0.31, 0.31, 0.06), mat(c, 0.4), rooms[2]))
  const stock = (time, q) => {
    bars.forEach((b, i) => { const k = ss(0.02 + i * 0.05, 0.12 + i * 0.05, q) * (1 - ss(0.96, 1, q)); b.visible = k > 0.01; b.scale.y = Math.max(0.001, k) })
    let held = null; const step = 0.095, u = clerk.g.position
    goods.forEach((g, n) => {
      const a = (q - 0.27 - n * step) / step, e = ss(0.1, 0.9, a), [x, y, z] = slots[n]
      g.position.set(lerp(-0.75, x, e), lerp(-0.85, y, e) + Math.sin(e * Math.PI) * 0.4, lerp(0.25, z, e) + Math.sin(e * Math.PI) * 0.45)
      size(g, ss(-0.1, 0.1, a) * (1 - ss(0.93 + n * 0.008, 0.96 + n * 0.006, q))) // and sold
      if (a > 0 && a <= 1) held = g
    })
    if (held) v.set(held.position.x - 0.12, Math.max(-0.35, held.position.y + 0.12), held.position.z - 0.5); else v.set(q < 0.27 ? -0.45 : 0.0, -0.1, -0.1)
    u.lerp(v, 0.3)
    if (held) for (const j of [0, 1]) clerk.reach(j, held.position.x + (j ? 0.2 : -0.2), held.position.y, held.position.z + 0.1)
    else if (q < 0.27) { clerk.reach(0, -0.86, 0.35 + Math.sin(time * 4) * 0.05, 0.1); clerk.reach(1, u.x + 0.4, u.y - 0.45, 0.2) }
    else { const w = Math.sin(time * 9) * 0.1; clerk.reach(0, u.x - 0.4, u.y + 0.4 + w, 0.3); clerk.reach(1, u.x + 0.4, u.y + 0.4 - w, 0.3) }
    clerk.head.rotation.y = q < 0.27 ? -0.5 : held ? 0.25 : 0
  }

  /* security: data is checked under a lens, stored in the safe and locked */
  const guard = add(C.yellow, rooms[3], 0.48), SX = 1.1
  mesh(rbox(1.3, 1.5, 0.8, 0.1), mat('#5d6684', 0.35), rooms[3], SX, -0.48, -0.25); mesh(rbox(1.08, 1.28, 0.1, 0.05), dark, rooms[3], SX, -0.48, 0.13)
  const lockBody = new THREE.Group(), shackle = new THREE.Group(); rooms[3].add(lockBody); lockBody.position.set(SX, -0.62, 0.3); lockBody.add(shackle)
  mesh(rbox(0.66, 0.54, 0.2, 0.08), mat(C.coral, 0.3), lockBody); mesh(new THREE.TorusGeometry(0.2, 0.055, 12, 28, Math.PI), mat('#dfe4ea', 0.25), shackle, 0, 0.12, 0); for (const s of [-1, 1]) mesh(rod, mat('#dfe4ea', 0.25), shackle, s * 0.2, 0.04, 0).scale.set(0.055, 0.2, 0.055)
  shackle.position.y = 0.2
  const safe = makeTick(lockBody, 0.9); safe.position.set(0, -0.02, 0.14)
  const data = [C.aqua, C.sky, C.violet].map((c) => { const g = new THREE.Group(); rooms[3].add(g); mesh(rbox(0.36, 0.36, 0.36, 0.05), mat(c, 0.3), g); for (const y of [-0.08, 0, 0.08]) mesh(rbox(0.22, 0.03, 0.02, 0.009), white, g, 0, y, 0.18); return g })
  const lens = new THREE.Group(); rooms[3].add(lens); mesh(new THREE.TorusGeometry(0.25, 0.04, 10, 32), glow, lens); mesh(rod, white, lens, 0.24, -0.26, 0).scale.set(0.035, 0.26, 0.035); lens.children[1].rotation.z = 0.75
  const protect = (time, q) => {
    let held = null; const gx = -0.7
    data.forEach((g, i) => {
      const a = (q - 0.02 - i * 0.22) / 0.3, come = ss(0, 0.35, a), go = ss(0.7, 1, a)
      g.position.set(lerp(lerp(-2.3, gx + 0.12, come), SX, go), lerp(-0.55, -0.45, go) + Math.sin(go * Math.PI) * 0.35, lerp(0.45, 0.2, go)); g.rotation.y = Math.sin(come * Math.PI) * 0.8
      size(g, ss(0, 0.1, a) * (1 - ss(0.88, 1, a))); if (a > 0.3 && a < 0.95) held = [g, a]
    })
    const check = held ? ss(0.32, 0.42, held[1]) * (1 - ss(0.64, 0.72, held[1])) : 0
    guard.g.position.set(gx + (held ? ss(0.7, 1, held[1]) * 0.5 : 0), 0.02 + Math.sin(time * 2.6) * 0.03, -0.1)
    const u = guard.g.position; lens.position.set(u.x + 0.12 + Math.sin(time * 5) * 0.05, -0.5 + Math.cos(time * 5) * 0.05, 0.78); size(lens, check)
    if (held && held[1] > 0.7) for (const j of [0, 1]) guard.reach(j, Math.min(held[0].position.x, u.x + 0.75) + (j ? 0.1 : -0.12), held[0].position.y, 0.5)
    else if (check > 0.05) { guard.reach(1, lens.position.x + 0.33, lens.position.y - 0.34, 0.75); guard.reach(0, u.x - 0.12, -0.5, 0.5) }
    else { const w = q > 0.8 ? 0.85 : 0, b = Math.sin(time * 8) * 0.06 * w; guard.reach(0, u.x - 0.42, u.y - 0.45 + w + b, 0.25); guard.reach(1, u.x + 0.42, u.y - 0.45 + w - b, 0.25) }
    const shut = back((q - 0.79) / 0.05) * (1 - ss(0.96, 1, q)); shackle.position.y = lerp(0.42, 0.2, shut); size(safe, back((q - 0.84) / 0.05) * (1 - ss(0.95, 0.99, q)))
    guard.head.rotation.set(check * 0.3, 0.2, 0)
  }

  const work = [[bank, 6.5], [heal, 7.5], [stock, 8.5], [protect, 7]]
  let begun = null

  /* ---------- the robot itself: glossy TV head on a small body ---------- */
  const root = new THREE.Group(), head = new THREE.Group(); root.add(head); scene.add(root)
  const body = new THREE.Group(); body.position.y = -TV.H / 2 * 0.25; body.scale.setScalar(0.75); root.add(body) // scaled towards the neck
  const S = robotMaterials(C.coral, C.yellow), Z = TV.D / 2, bottom = -TV.H / 2
  const put = (parent, m, list) => mesh(merge(list), m, parent)
  const two = (f) => [f(-1), f(1)]
  put(head, S.shell, [new RoundedBoxGeometry(TV.W, TV.H, TV.D, 8, 0.46)])
  put(head, S.trim, [rbox(TV.W - 0.3, TV.H - 0.26, 0.1, 0.05, 0, 0, Z - 0.03), ...two((s) => tube(0.47, 0.47, 0.12, 'x', s * (TV.W / 2 + 0.02), 0, 0, 40))])
  put(head, S.shell, [rbox(TV.W - 0.36, TV.H - 0.32, 0.12, 0.06, 0, 0, Z - 0.02)])
  put(head, S.metal, [...two((s) => tube(0.41, 0.41, 0.26, 'x', s * (TV.W / 2 + 0.06), 0, 0, 40)), ...two((s) => ring(0.4, 0.035, 'x', s * (TV.W / 2 + 0.19), 0, 0)), ...[0.02, 0.07, 0.12].flatMap((o) => two((s) => ring(0.42, 0.016, 'x', s * (TV.W / 2 + 0.03 + o), 0, 0))), tube(0.36, 0.42, 0.3, 'y', 0, bottom - 0.06, 0, 40)])
  put(head, S.glow, two((s) => tube(0.3, 0.3, 0.05, 'x', s * (TV.W / 2 + 0.19), 0, 0, 40)))
  put(head, S.accent, two((s) => fin(0.6, 0.8, 0.17).rotateY(Math.PI / 2 - s * 0.45).rotateZ(-s * 0.2).translate(s * 1.35, TV.H / 2 - 0.1, -0.05)))
  mesh(new RoundedBoxGeometry(TV.w + 0.1, TV.h + 0.1, 0.12, 5, 0.06), S.dark, head, 0, TV.sy, Z + 0.01)
  // body
  const by = bottom - 0.66
  put(body, S.shell, [new RoundedBoxGeometry(1.36, 1, 0.92, 6, 0.32).translate(0, by, 0), rbox(0.94, 0.62, 0.1, 0.05, 0, by + 0.02, 0.45), ...two((s) => new THREE.SphereGeometry(0.33, 28, 20).scale(1, 0.72, 1.4).translate(s * 0.4, by - 0.92, 0.12))])
  put(body, S.trim, [rbox(1.01, 0.69, 0.1, 0.05, 0, by + 0.02, 0.43), ...two((s) => rbox(0.56, 0.07, 0.82, 0.03, s * 0.4, by - 1.12, 0.12))])
  put(body, S.metal, [...two((s) => tube(0.13, 0.13, 0.5, 'y', s * 0.4, by - 0.62, 0)), ...[0.5, 0.58, 0.66, 0.74].flatMap((y) => two((s) => ring(0.145, 0.045, 'y', s * 0.4, by - y, 0))), ...two((s) => new THREE.SphereGeometry(0.2, 24, 18).translate(s * 0.74, by + 0.26, 0))])
  put(body, S.glow, two((s) => rbox(0.25, 0.12, 0.05, 0.024, s * 0.22, by + 0.14, 0.5)))
  const U = { map: { value: rt.texture }, uTime: { value: 0 }, uOn: { value: 1 }, uFizz: { value: 0 } }
  const sg = new THREE.PlaneGeometry(TV.w, TV.h, 28, 20)
  { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.13 * (1 - (p.getX(i) / (TV.w / 2)) ** 2) * (1 - (p.getY(i) / (TV.h / 2)) ** 2)) }
  mesh(sg, new THREE.ShaderMaterial({
    uniforms: U, toneMapped: false,
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vU;uniform sampler2D map;uniform float uTime,uOn,uFizz;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 c=(vU-.5)*2.;vec2 b=abs(c)*vec2(${(TV.w / TV.h).toFixed(3)},1.)-vec2(${(TV.w / TV.h).toFixed(3)},1.)+.2;if(length(max(b,0.))>.2)discard;
        vec2 u=vU;u.x+=uFizz*(h(vec2(floor(u.y*36.),floor(uTime*30.)))-.5)*.22;
        float open=smoothstep(0.,.75,uOn);u.y=(u.y-.5)/max(open,.012)+.5;
        vec3 k=texture2D(map,u).rgb;k=mix(k,vec3(h(floor(vU*vec2(180.,110.))+floor(uTime*30.))),uFizz*.75);
        float inside=step(abs(vU.y-.5),max(open,.012)*.5)*step(abs(c.x),smoothstep(0.,.25,uOn));
        k=mix(k,vec3(1.),(1.-open)*.8)*inside+vec3(.006,.012,.03)*(1.-inside);
        k*=.95+.05*sin(vU.y*430.);k*=1.-.3*pow(length(c)*.72,4.);
        k+=.16*smoothstep(.02,.0,abs(c.x*.5+c.y*.9-.92+.12*c.x*c.x)-.1)*smoothstep(.2,.9,c.y); // window reflection
        gl_FragColor=vec4(k,1.);
        #include <colorspace_fragment>
      }`,
  }), head, 0, TV.sy, Z + 0.075)
  const ky = -TV.H / 2 + 0.29, kz = Z + 0.07 // controls sit under the screen
  const knobs = [1.2, 1.5].map((x) => { const g = new THREE.Group(); g.position.set(x, ky, kz); head.add(g); const k = mesh(new THREE.CylinderGeometry(1, 1, 1, 40), S.metal, g); k.rotation.x = Math.PI / 2; k.scale.set(0.1, 0.1, 0.1); mesh(new THREE.BoxGeometry(0.03, 0.14, 0.04), dark, g, 0, 0.02, 0.06); return g })
  for (let i = 0; i < 7; i++) mesh(rbox(0.045, 0.18, 0.06, 0.02), dark, head, -1.6 + i * 0.1, ky, kz - 0.03)
  mesh(rbox(0.3, 0.05, 0.05, 0.02), glow, head, 0, ky, kz - 0.03)
  const caps = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20)
  const limbs = [-1, 1].map((s) => {
    const a = new THREE.Group(); a.position.set(s * 0.8, by + 0.26, 0.04); body.add(a)
    mesh(caps(0.1, 0.26), S.metal, a, 0, -0.18); const e = new THREE.Group(); e.position.y = -0.42; a.add(e)
    mesh(rbox(0.32, 0.6, 0.34, 0.13), S.shell, e, 0, -0.24); mesh(merge([0, 1, 2].map((i) => ring(0.13, 0.03, 'y', 0, -0.52 - i * 0.045, 0))), S.metal, e)
    const h = mesh(gloveGeometry(s > 0), mat('#39404d', 0.4), e, 0, -0.74, 0); h.rotation.x = Math.PI / 2; h.scale.setScalar(2)
    return { a, e, s }
  })
  root.traverse((o) => { if (o.isMesh) o.castShadow = true })

  const update = (renderer, { s, time, scale, ptr, position, rotation }) => {
    root.visible = scale > 0.01; if (!root.visible) return
    root.position.copy(position); root.position.y += TV.y; root.rotation.copy(rotation); root.scale.setScalar(scale * TV.scale)
    head.rotation.set(-ptr.y * 0.1, ptr.x * 0.14, Math.sin(time * 1.1) * 0.025)
    if (begun === null && scale > 0.95) begun = time
    work.forEach(([job, base], i) => { const [level, q] = time === 0 ? [5, 0.86] : round(Math.max(0, time - (begun ?? time)), base); job(time, q); learn(i, level) })
    const blink = 1 - 0.9 * Math.max(0, 1 - Math.abs((time % 2.7) - 0.12) / 0.1); for (const a of agents) for (const e of a.eyes) e.scale.y = blink
    // the industries scene: the picture moves in on one room, with its neighbours still in sight
    const near = ss(0.84, 0.94, s) * (1 - ss(1.24, 1.3, s)), at = rooms[industryAt(s)].position
    cam.position.lerp(d.set(at.x * 0.78 * near, at.y * 0.85 * near, lerp(7, 4.5, near)), 0.07)
    const on = clamp((scale - 0.8) * 5), off = ss(1.25, 1.48, s)
    U.uTime.value = time % 100; U.uFizz.value = Math.sin(on * Math.PI) * 0.8; U.uOn.value = on * (1 - off) // static only while switching on
    knobs.forEach((k, i) => { k.rotation.z = Math.sin(time * 0.7 + i) * 0.4 })
    const w = time % 7, hi = time === 0 ? 0 : ss(0.3, 0.8, w) * (1 - ss(2.6, 3.1, w)) // a friendly wave now and then
    limbs.forEach((l) => {
      const wave = l.s > 0 ? hi : 0
      l.a.rotation.z = l.s * lerp(0.3 + Math.sin(time * 1.6 + l.s) * 0.06, 1.25, wave); l.e.rotation.z = l.s * lerp(-0.22, 1.0 + Math.sin(time * 9) * 0.28, wave)
    })
    const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(show, cam); renderer.setRenderTarget(old)
  }
  const dispose = () => { show.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.() }); rt.dispose() }
  return { update, dispose }
}
