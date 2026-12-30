// The helpers: they fly into the paper storm, grab pages with both hands and stack them by colour.
// Everything is a pure function of the scroll position, so scrolling back undoes the work.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clamp, ss, lerp } from '../lib/math.js'
import { makeRobot, FLOOR } from './robots.js'

const TRIPS = 3, FROM = 2.62, TO = 3.38, SHEET = 0.027, LIMB = 0.3
// phases of one trip, 0..1
const T = { reach: 0.36, grab: 0.5, arrive: 0.78, drop: 0.92 }

const finger = (x, y, z, rz, l) => { const g = new THREE.CapsuleGeometry(0.027, l, 4, 8); g.rotateX(Math.PI / 2); g.rotateY(rz); g.translate(x, y, z); return g }
export function gloveGeometry(mirrored = false) {
  const palm = new THREE.SphereGeometry(0.075, 16, 12); palm.scale(1, 0.72, 1.1)
  const g = mergeGeometries([palm, finger(-0.045, 0, 0.1, -0.15, 0.06), finger(0, 0, 0.115, 0, 0.07), finger(0.045, 0, 0.1, 0.15, 0.06), finger(-0.08, 0.035, 0.03, -0.9, 0.05)])
  if (mirrored) { // swap the winding so the flipped hand isn't inside out
    g.scale(-1, 1, 1)
    const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t }
  }
  return g
}

export function makeBots({ scene, count, papers, groundY, looks }) {
  const robots = looks.map((l) => { const r = makeRobot(l); scene.add(r.root); return r })
  const pos = Array.from({ length: count }, () => new THREE.Vector3(0, 0.5, 0))
  const stacks = [[-2.1, -0.45], [-1.6, -1.25], [-0.95, -1.9], [0.95, -1.9], [1.6, -1.25], [2.1, -0.45]].map(([x, z]) => new THREE.Vector3(x, groundY + 0.02, z))
  const spots = [ // where each bot meets the storm on every trip
    [[-2.5, 1.2, 0.9], [-1.7, 0.1, 1.5], [-2.3, 0.6, 0.6]], [[-1.4, 1.7, 0.4], [-2.6, 1.0, 0.2], [-1.3, 1.1, 0.9]],
    [[-0.7, 1.9, -0.8], [-1.2, 1.5, -0.2], [-0.8, 1.5, -1.0]], [[0.8, 1.9, -0.6], [1.3, 1.4, 0.2], [0.8, 1.6, -0.9]],
    [[1.5, 1.6, 0.5], [2.5, 0.9, 0.4], [1.4, 1.0, 1.0]], [[2.5, 1.2, 0.8], [1.8, 0.1, 1.5], [2.3, 0.5, 0.7]],
  ].map((l) => l.map((p) => new THREE.Vector3(...p)))
  const total = Array.from({ length: count }, (_, k) => Math.floor((papers - 1 - k) / count) + 1)
  const batch = total.map((n) => Math.ceil(n / TRIPS))
  const state = pos.map(() => ({ w: 0, hold: new THREE.Vector3(), fwd: new THREE.Vector3(0, 0, 1), right: new THREE.Vector3(1, 0, 0), yaw: 0 }))

  /* arms and gloves */
  const seg = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 12), new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 }), count * 4)
  const elbow = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), seg.material, count * 2)
  const white = new THREE.MeshStandardMaterial({ color: '#39404d', roughness: 0.45 })
  const hands = [gloveGeometry(), gloveGeometry(true)].map((g) => new THREE.InstancedMesh(g, white, count))
  const col = new THREE.Color()
  for (let k = 0; k < count; k++) { for (let j = 0; j < 4; j++) seg.setColorAt(k * 4 + j, col.set(j % 2 ? looks[k].color : '#c4cbd3')); col.set('#c4cbd3'); elbow.setColorAt(k * 2, col); elbow.setColorAt(k * 2 + 1, col) }
  for (const m of [seg, elbow, ...hands]) { m.castShadow = true; m.frustumCulled = false; scene.add(m) }

  const a = new THREE.Vector3(), b = new THREE.Vector3(), sh = new THREE.Vector3(), hd = new THREE.Vector3(), el = new THREE.Vector3(), d = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3(), sc = new THREE.Vector3()
  const UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler()
  const link = (i, p, q, r) => { d.copy(q).sub(p); const l = Math.max(d.length(), 1e-4); Q.setFromUnitVectors(UP, d.divideScalar(l)); seg.setMatrixAt(i, M.compose(a.copy(p).add(q).multiplyScalar(0.5), Q, sc.set(r, l, r))) }
  // body position that puts the held pages right above the stack
  const above = (k, trip, out, f) => out.copy(stacks[k]).addScaledVector(f, -0.5).setY(stacks[k].y + Math.min(total[k], batch[k] * trip) * SHEET + 0.27)

  const update = (s, time, camPos, scale) => {
    const visible = scale > 0.01
    for (const m of [seg, elbow, ...hands]) m.visible = visible
    robots.forEach((r) => { r.root.visible = visible })
    if (!visible && s > TO) return
    const prog = clamp((s - FROM) / (TO - FROM))
    for (let k = 0; k < count; k++) {
      const st = state[k], P = pos[k], w = st.w = clamp(prog * (TRIPS + 0.5) - k * 0.1, 0, TRIPS)
      const trip = Math.min(TRIPS - 1, Math.floor(w)), f = w - trip
      const rover = robots[k].type === 'rover', land = trip === TRIPS - 1 ? ss(T.drop, 1, f) : 0
      const an = (k / count) * 6.2832 + time * 0.28 + Math.min(s, FROM) * 0.6
      st.fwd.set(camPos.x - P.x, 0, camPos.z - P.z).normalize(); st.right.set(st.fwd.z, 0, -st.fwd.x); st.yaw = Math.atan2(st.fwd.x, st.fwd.z)

      /* flight: storm, stack, up again */
      if (trip === 0) from.set(Math.cos(an) * 2.5, 0.55 + Math.sin((k / count) * 12.566) * 0.45, Math.sin(an) * 2.5).multiplyScalar(ss(1.5, 2.15, s))
      else { above(k, trip - 1, from, st.fwd); from.y += 0.3 }
      above(k, trip, to, st.fwd)
      if (f < T.grab) P.lerpVectors(from, spots[k][trip], ss(0, T.reach, f))
      else { const m = ss(T.grab, T.arrive, f); P.lerpVectors(spots[k][trip], to, m); P.y += Math.sin(m * Math.PI) * 0.35 + ss(T.drop, 1, f) * 0.3 }
      const busy = ss(T.grab, T.grab + 0.1, f) * (1 - ss(T.drop, 1, f))
      if (rover) { P.y = groundY + FLOOR.rover; P.addScaledVector(st.right, land * 0.62 * (Math.sign(stacks[k].x) || 1)) } // on its wheels, beside the finished stack
      else {
        P.y += Math.sin(time * 1.8 + k * 1.7) * lerp(0.09, 0.015, busy) * (1 - land)
        if (land) P.lerp(a.copy(stacks[k]).setY(stacks[k].y + total[k] * SHEET + FLOOR.walker), land) // the last landing is on top of the finished stack
      }

      /* hands: open while reaching, closed around the pages, then a wave when the work is done */
      const open = ss(0.05, 0.25, f) * (1 - ss(T.reach + 0.04, T.grab, f))
      const held = ss(T.reach, T.grab, f) * (1 - ss(T.drop - 0.04, 1, f))
      const done = w >= TRIPS ? 1 : 0, cheer = done * ss(TO - 0.08, TO + 0.05, s)
      st.hold.copy(P).addScaledVector(st.fwd, 0.5); st.hold.y -= rover ? 0.02 : 0.22
      if (rover) st.hold.y = lerp(st.hold.y, stacks[k].y + Math.min(total[k], batch[k] * trip) * SHEET + 0.05, ss(T.grab + 0.12, T.arrive, f) * (1 - ss(T.drop, 1, f)))
      const hy = st.hold.y - P.y
      for (let j = 0; j < 2; j++) {
        const side = j ? 1 : -1
        sh.copy(P).addScaledVector(st.right, side * (rover ? 0.27 : 0.25)).addScaledVector(st.fwd, 0.02); sh.y -= rover ? 0.05 : 0.12
        const wave = Math.sin(time * 7 + k + j * 0.6) * 0.09
        const out = lerp(lerp(0.4, 0.215, held), 0.4, open), fw = lerp(lerp(0.2, 0.5, held), 0.56, open), y = lerp(lerp(rover ? -0.12 : -0.4, hy, held), 0.06 + Math.sin(time * 6 + j * 2) * 0.05, open)
        hd.copy(P).addScaledVector(st.right, side * lerp(out, 0.6 + wave, cheer)).addScaledVector(st.fwd, lerp(fw, 0.12, cheer)); hd.y += lerp(y, 0.4, cheer)
        d.copy(hd).sub(sh); const len = d.length(), max = LIMB * 2 - 0.01
        if (len > max) hd.copy(sh).addScaledVector(d, max / len)
        const bend = Math.sqrt(Math.max(0, LIMB * LIMB - Math.min(len, max) ** 2 / 4))
        el.copy(sh).add(hd).multiplyScalar(0.5).addScaledVector(st.right, side * bend * 0.8); el.y -= bend * 0.6
        for (const v of [sh, el, hd]) v.sub(P).multiplyScalar(scale).add(P)
        const r = 0.036 * scale, i = k * 2 + j
        link(i * 2, sh, el, r); link(i * 2 + 1, el, hd, r * 1.75)
        elbow.setMatrixAt(i, M.compose(el, Q.identity(), sc.setScalar(r * 1.7)))
        // fingers follow the forearm, curl inward around the pages, point up when waving
        E.set(lerp(-0.25 * open, -1.5, cheer), st.yaw - side * lerp(0.25 * open, 0.75, held), side * wave * cheer * 3, 'YXZ')
        hands[j].setMatrixAt(k, M.compose(hd, Q.setFromEuler(E), sc.setScalar(scale)))
      }

      const R = robots[k], blink = 1 - 0.93 * Math.max(0, 1 - Math.abs(((time + k * 0.9) % 4.1) - 0.12) / 0.1)
      R.root.position.copy(P); R.root.rotation.y = st.yaw; R.root.scale.setScalar(Math.max(0.001, scale))
      if (cheer) R.root.position.y += rover ? 0 : Math.abs(Math.sin(time * 5 + k)) * 0.06 * cheer
      R.head.rotation.set(lerp(0.05, 0.24, held) - open * 0.3 - cheer * 0.12, Math.sin(time * 0.9 + k * 2) * 0.16 * (1 - held), Math.sin(time * 1.3 + k) * 0.05)
      R.eyes.scale.y = blink
      if (R.wheels) R.wheels.rotation.x = (P.x * st.fwd.x + P.z * st.fwd.z + P.x) / 0.24
      R.jets?.forEach((m, j) => { m.visible = land < 0.9; m.scale.set(1, (0.75 + 0.3 * Math.sin(time * 38 + j * 2 + k)) * (1 - land), 1) })
    }
    for (const m of [seg, elbow, ...hands]) m.instanceMatrix.needsUpdate = true
  }

  // Moves one page from its place in the storm (p, q) into the hands and onto the stack. Returns how flat it is.
  const carry = (i, p, q) => {
    const k = i % count, n = Math.floor(i / count), trip = Math.floor(n / batch[k]), order = n % batch[k], late = order / batch[k]
    const f = state[k].w - trip
    if (f <= 0.16) return 0
    const st = state[k], take = ss(0.18 + late * 0.14, 0.34 + late * 0.14, f), put = ss(T.arrive + 0.01, T.drop - 0.04, f)
    b.copy(st.hold); b.y += order * SHEET * 0.9
    p.lerp(b, take)
    E.set(-Math.PI / 2 + 0.16 * (1 - put), 0, st.yaw + Math.sin(i * 7) * 0.09, 'XYZ')
    // tilt towards the viewer in the bot's own frame
    Q2.setFromAxisAngle(UP, st.yaw).multiply(Q.setFromEuler(E.set(E.x, 0, Math.sin(i * 7) * 0.09)))
    q.slerp(Q2, take)
    if (put > 0) {
      b.copy(stacks[k]); b.y += n * SHEET
      p.lerp(b, put)
      q.slerp(Q.setFromEuler(E.set(-Math.PI / 2, 0, Math.sin(i * 3) * 0.05)), put)
    }
    return take
  }
  return { pos, update, carry }
}
