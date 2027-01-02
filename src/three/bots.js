// Four blocky agents float in space. Each one runs three systems at once, and its work is shown live on their screens.
// All four share one view and the camera holds still (see `teamShots`).
import * as THREE from 'three'
import { C } from '../lib/palette.js'
import { clamp, ss, lerp, back } from '../lib/math.js'
import { rbox, merge } from './robots.js'
import { JOBS, paint } from './screens.js'

const LEAD = 0, ENGINEER = 1, DESIGNER = 2 // 3 is the researcher
const ROLES = ['Team lead', 'Engineer', 'Designer', 'Researcher']
const V = (x, y, z) => new THREE.Vector3(x, y, z)
// Two rows of two: lead and researcher above, designer and engineer below. Same order as ROLES.
const HOMES = [V(-1.85, 0.4, -0.3), V(1.85, -2.25, 0), V(-1.85, -2.25, 0), V(1.85, 0.4, -0.3)]
const both = (f) => [f(-1), f(1)]

/* one robot: a chunky block with square eyes, corner bumps, stubby arms and four little legs; feet at y = 0 */
function makeBlocky(role, mats) {
  const root = new THREE.Group()
  const add = (parent, mat, ...geos) => { const m = new THREE.Mesh(merge(geos), mats[mat]); m.castShadow = true; parent.add(m); return m }
  const body = new THREE.Group(); body.position.y = 0.2; root.add(body)
  add(body, 'skin', rbox(0.74, 0.46, 0.44, 0.025, 0, 0.23, 0), ...both((s) => rbox(0.14, 0.08, 0.3, 0.02, s * 0.27, 0.49, 0)))
  const eyes = new THREE.Group(); eyes.position.set(0, 0.28, 0.222); body.add(eyes)
  add(eyes, 'dark', ...both((s) => rbox(0.1, 0.16, 0.03, 0.008, s * 0.18, 0, 0)))
  add(eyes, 'white', ...both((s) => rbox(0.035, 0.045, 0.02, 0.004, s * 0.18 + 0.022, 0.042, 0.012)))
  const arms = both((s) => { const g = new THREE.Group(); g.position.set(s * 0.38, 0.27, 0.02); add(g, 'skin', rbox(0.14, 0.3, 0.17, 0.022, 0, -0.11, 0)); body.add(g); return g })
  const legs = [-0.27, -0.11, 0.11, 0.27].map((x) => { const g = new THREE.Group(); g.position.set(x, 0.22, 0); add(g, 'skin', rbox(0.1, 0.22, 0.2, 0.018, 0, -0.11, 0)); root.add(g); return g })

  if (role === LEAD) { // headset
    add(body, 'dark', rbox(0.84, 0.05, 0.1, 0.02, 0, 0.56, 0), ...both((s) => rbox(0.05, 0.28, 0.1, 0.02, s * 0.405, 0.45, 0)), rbox(0.03, 0.03, 0.26, 0.01, 0.4, 0.13, 0.15), rbox(0.14, 0.05, 0.05, 0.015, 0.33, 0.13, 0.27))
  } else if (role === ENGINEER) { // hard hat
    add(body, 'yellow', rbox(0.84, 0.05, 0.56, 0.02, 0, 0.5, 0.04), rbox(0.64, 0.14, 0.4, 0.04, 0, 0.58, 0), rbox(0.14, 0.2, 0.44, 0.03, 0, 0.59, 0))
  } else if (role === DESIGNER) { // neckerchief and a few paint blocks
    add(body, 'aqua', rbox(0.78, 0.09, 0.48, 0.02, 0, 0.07, 0), rbox(0.12, 0.16, 0.04, 0.015, -0.2, -0.01, 0.245))
    add(body, 'yellow', rbox(0.07, 0.07, 0.02, 0.006, 0.3, 0.37, 0.22)); add(body, 'sky', rbox(0.05, 0.05, 0.02, 0.006, 0.33, 0.29, 0.22))
  } else { // square glasses
    const frame = (s) => [[0, 0.105, 0.2, 0.025], [0, -0.105, 0.2, 0.025], [-0.095, 0, 0.025, 0.22], [0.095, 0, 0.025, 0.22]].map(([x, y, w, h]) => rbox(w, h, 0.03, 0.006, s * 0.18 + x, 0.28 + y, 0.25))
    add(body, 'white', ...both(frame).flat(), rbox(0.16, 0.025, 0.03, 0.006, 0, 0.3, 0.25), ...both((s) => rbox(0.1, 0.025, 0.03, 0.006, s * 0.33, 0.3, 0.24)))
  }
  return { root, body, eyes, arms, legs }
}

function label(text) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), map = new THREE.CanvasTexture(c); c.width = 384; c.height = 72
  const draw = () => { x.clearRect(0, 0, 384, 72); x.font = '600 44px "Onest Variable",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(text, 192, 38); map.needsUpdate = true }
  map.colorSpace = THREE.SRGBColorSpace; draw(); document.fonts.ready.then(draw)
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); s.scale.set(1.12, 0.21, 1); s.renderOrder = 5
  return s
}

// One fixed camera for world.js: time, position, target, shift on wide screens, distance factor on tall screens.
export const teamShots = [1.9, 3.72].map((s) => [s, [0, 0.9, 10.3], [0, 0.02, 0], 0.172, 2.08])

export function makeBots({ scene, small, calm }) {
  const clay = (color, roughness = 0.5) => new THREE.MeshStandardMaterial({ color, roughness })
  const mats = { skin: clay(C.coral, 0.55), dark: clay('#10131c', 0.3), white: clay('#ffffff', 0.4), yellow: clay(C.yellow), aqua: clay(C.aqua), sky: clay(C.sky), pink: clay(C.pink), steel: clay(C.steel), slate: clay(C.slate, 0.7) }
  const tint = ['yellow', 'sky', 'pink', 'aqua'] // one colour per role
  const block = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(rbox(w, h, d, 0.02), mats[mat]); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m }

  /* each robot has its own floating platform with three systems around it */
  const K = small ? 1 : 1.6, face = new THREE.PlaneGeometry(1.16, 0.725)
  const SEATS = [[-1.1, 1.02, 0.02, 0.5], [0, 1.52, -0.42, 0], [1.1, 1.02, 0.02, -0.5]] // x, y, z, turn
  const crew = ROLES.map((name, k) => {
    const root = new THREE.Group(); scene.add(root)
    const bot = makeBlocky(k, mats); root.add(bot.root)
    block(1.5, 0.1, 1, 'slate', 0, -0.05, 0, root); block(1.54, 0.03, 1.04, tint[k], 0, -0.03, 0, root); block(0.9, 0.1, 0.6, 'steel', 0, -0.14, 0, root)
    const systems = SEATS.map(([x, y, z, turn], j) => {
      const g = new THREE.Group(); g.rotation.y = turn; root.add(g)
      const edge = block(1.25, 0.815, 0.03, tint[k], 0, 0, 0, g); block(1.21, 0.775, 0.06, 'dark', 0, 0, 0, g)
      const c = document.createElement('canvas'); c.width = 320 * K; c.height = 200 * K
      const ctx = c.getContext('2d'), map = new THREE.CanvasTexture(c); ctx.scale(K, K); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4
      const m = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map, toneMapped: false })); m.position.z = 0.033; g.add(m)
      return { g, edge, ctx, map, x, y, z, last: -9, p: -9, was: -1, shift: j * 1.7 + k * 0.9 }
    })
    const tag = small ? null : label(name); if (tag) { tag.position.set(0, -0.36, 0.5); root.add(tag) }
    return { root, bot, systems, tag }
  })

  /* dotted lines from the lead to everyone: the team keeps talking */
  const DOTS = 13, dots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, 0.055, 0.055), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), DOTS * 3)
  dots.frustumCulled = false; scene.add(dots)
  for (let i = 0; i < DOTS * 3; i++) dots.setColorAt(i, new THREE.Color(C[tint[1 + Math.floor(i / DOTS)]]))

  const a = V(), b = V(), d = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), DOWN = V(0, -1, 0), start = V(0, -0.65, 0)
  const reach = (bot, j, target) => { // stretches an arm towards a point
    bot.root.updateWorldMatrix(true, true); bot.arms[j].getWorldPosition(a); d.copy(target).sub(a).normalize(); bot.body.getWorldQuaternion(Q)
    bot.arms[j].quaternion.setFromUnitVectors(DOWN, d.applyQuaternion(Q.invert()))
  }
  let turn = 0
  const update = (s, time, camPos, scale) => {
    const visible = scale > 0.01, gone = 1 - ss(3.52, 3.76, s), enter = ss(1.82, 2.35, s), p = clamp((s - 2.6) / 0.8), joy = ss(3.33, 3.38, s) * gone
    turn++
    crew.forEach(({ root, bot, systems, tag }, k) => {
      root.visible = visible && (k === LEAD || s > 1.84); if (!root.visible) return
      const size = scale * (k === LEAD ? lerp(1.7, 1, enter) : back((s - 1.84) / 0.3))
      root.position.lerpVectors(start, HOMES[k], enter); root.position.y += Math.sin(time * 0.9 + k * 1.7) * 0.05 * enter; root.position.z += Math.sin(enter * Math.PI) * 1.2
      root.scale.setScalar(Math.max(0.001, size)); root.rotation.set(0, (1 - enter) * (k === LEAD ? 0 : 5) + Math.sin(time * 0.5 + k) * 0.03, 0)
      root.children.forEach((m) => { if (m.isMesh) m.visible = enter > 0.25 })

      /* work on one system, then the next, while the others keep running */
      const clock = (calm ? p * 30 : time) / 1.9 + k * 0.7, now = Math.floor(clock) % 3, f = clock % 1, go = ss(0, 0.25, f) * (1 - ss(0.85, 1, f)) * enter
      const side = now - 1, tap = Math.abs(Math.sin(clock * 1.9 * 5)) * 0.5 * go
      bot.root.rotation.y = side * 0.55 * go * (1 - joy); bot.root.position.set(side * 0.12 * go, joy * Math.abs(Math.sin(time * 5 + k * 0.9)) * 0.14, 0.12)
      bot.body.scale.y = 1 + Math.sin(time * 3 + k * 1.6) * 0.012; bot.body.rotation.set(side ? 0 : -0.12 * go * (1 - joy), 0, Math.sin(time * 3 + k) * 0.02)
      bot.legs.forEach((l, j) => { l.rotation.x = Math.sin(f * 18 + j * 3.14) * 0.3 * (f < 0.25 && now >= 0 ? 1 : 0) * enter })
      bot.eyes.scale.y = 1 - 0.92 * Math.max(0, 1 - Math.abs(((time + k * 1.1) % 3.9) - 0.12) / 0.1)
      bot.eyes.position.set(side * 0.03 * go, 0.28 + (side ? 0 : 0.03 * go), 0.222)
      const rest = lerp(1, 2.5, joy); bot.arms[0].rotation.set(0, 0, -rest - Math.sin(time * 8 + k) * 0.25 * joy); bot.arms[1].rotation.set(0, 0, rest + Math.sin(time * 8 + k) * 0.25 * joy)

      systems.forEach((y, j) => {
        const open = back((s - 2.02 - j * 0.05) / 0.3), lit = j === now ? go : 0
        y.g.visible = open > 0.01; if (!y.g.visible) return
        y.g.scale.setScalar(open * (1 + lit * 0.05)); y.g.position.set(y.x * lerp(0.4, 1, open), y.y + Math.sin(time * 1.3 + j * 2 + k) * 0.025, y.z + lit * 0.08)
        y.edge.scale.set(1 + lit * 0.02, 1 + lit * 0.03, 1)
        if (lit > 0.05 && !joy) { b.set((Math.sin(clock * 9) * 0.3), tap * 0.3 - 0.1, 0.05); y.g.updateWorldMatrix(true, false); b.applyMatrix4(y.g.matrixWorld); reach(bot, side < 0 ? 0 : 1, b); if (!side) reach(bot, 0, b) }
        // repaint about four of the twelve screens per frame
        const on = j === now && lit > 0.05 ? 1 : 0
        if (y.last < 0 || on !== y.was || (time - y.last > 0.05 && (turn + k + j) % 3 === 0) || (calm && Math.abs(p - y.p) > 0.01)) { paint(y.ctx, JOBS[k][j], (calm ? p * 30 : time) + y.shift, C[tint[k]], on); y.map.needsUpdate = true; y.last = time; y.p = p; y.was = on }
      })
      if (tag) tag.material.opacity = ss(2.25, 2.45, s) * gone
    })

    const talk = ss(2.3, 2.5, s) * gone
    dots.visible = visible && talk > 0.01
    if (dots.visible) {
      for (let k = 1; k < 4; k++) for (let i = 0; i < DOTS; i++) {
        const u = (i + ((time * 0.9 + p * 8) % 1)) / DOTS, z = talk * clamp(Math.sin(u * Math.PI) * 3)
        b.copy(crew[LEAD].root.position); b.y += 0.3; b.z -= 0.75; d.copy(crew[k].root.position); d.y += 0.5; d.z -= 0.75; b.lerp(d, u)
        dots.setMatrixAt((k - 1) * DOTS + i, M.makeScale(z, z, z).setPosition(b))
      }
      dots.instanceMatrix.needsUpdate = true
    }
  }
  document.fonts.ready.then(() => crew.forEach((c) => c.systems.forEach((y) => { y.last = -9 })))
  return { update }
}
