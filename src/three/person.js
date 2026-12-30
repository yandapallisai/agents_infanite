import * as THREE from 'three'
import { C } from '../lib/palette.js'
const cache = new Map()
const mat = (c) => { if (!cache.has(c)) cache.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 })); return cache.get(c) }
const caps = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14)
const G = { head: new THREE.SphereGeometry(0.235, 28, 22), hair: new THREE.SphereGeometry(0.258, 28, 16, 0, 6.2832, 0, 1.65), bun: new THREE.SphereGeometry(0.11, 18, 14), torso: caps(0.185, 0.3), arm: caps(0.062, 0.2), hand: new THREE.SphereGeometry(0.075, 14, 10), leg: caps(0.085, 0.2), shoe: caps(0.08, 0.1), eye: new THREE.SphereGeometry(0.026, 10, 8), ear: new THREE.SphereGeometry(0.05, 10, 8) }

export function makePerson({ skin = '#a9693f', hair = '#1b1420', top = C.coral, legs = C.violet, shoe = '#ffffff' } = {}) {
  const root = new THREE.Group(), body = new THREE.Group()
  root.add(body)
  const add = (parent, geo, color, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m
  }
  const pivot = (parent, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g }
  add(body, G.torso, top, 0, 0.3)
  const head = pivot(body, 0, 0.66)
  add(head, G.head, skin, 0, 0.2)
  add(head, G.hair, hair, 0, 0.22, -0.02).rotation.x = -0.42
  add(head, G.bun, hair, 0, 0.42, -0.17)
  for (const s of [-1, 1]) { add(head, G.eye, '#151019', s * 0.085, 0.19, 0.22); add(head, G.ear, skin, s * 0.235, 0.18) }
  const limb = (s) => {
    const sh = pivot(body, s * 0.225, 0.5); add(sh, G.arm, top, 0, -0.14)
    const el = pivot(sh, 0, -0.29); add(el, G.arm, skin, 0, -0.12); add(el, G.hand, skin, 0, -0.27)
    const hip = pivot(body, s * 0.1, 0.03); add(hip, G.leg, legs, 0, -0.14)
    const kn = pivot(hip, 0, -0.29); add(kn, G.leg, legs, 0, -0.13); add(kn, G.shoe, shoe, 0, -0.28, 0.05).rotation.x = Math.PI / 2
    return { sh, el, hip, kn, s }
  }
  const L = limb(-1), R = limb(1)
  // sit: 0..1, look: head pitch, reach: 0..1 raise the right arm, type: 0..1 hands on desk, walk: phase or null
  const pose = ({ sit = 0, look = 0, reach = 0, type = 0, walk = null, time = 0, slump = 0 }) => {
    const w = walk === null ? 0 : Math.sin(walk), stride = walk === null ? 0 : 0.55
    body.position.y = 0.67 - sit * 0.22 + (walk === null ? 0 : Math.abs(Math.cos(walk)) * 0.035)
    body.rotation.x = slump * 0.3
    head.rotation.x = look
    for (const l of [L, R]) {
      const k = l.s * w
      l.hip.rotation.x = -sit * 1.5 - slump * 0.3 + k * stride
      l.kn.rotation.x = sit * 1.5 + Math.max(0, -k) * stride * 1.2
      l.sh.rotation.set(-type * 0.75 - k * stride * 0.8, 0, l.s * 0.12)
      l.el.rotation.x = -type * (0.95 + Math.sin(time * 11 + l.s * 2) * 0.07) - (walk === null ? 0.15 : 0.45)
    }
    R.sh.rotation.x -= reach * 2.1
    R.el.rotation.x += Math.sin(time * 2) * 0.12 * reach
    L.sh.rotation.x -= reach * 0.5
  }
  pose({})
  return { root, pose }
}
