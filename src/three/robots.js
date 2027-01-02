// Two original toy robots: a walker (big rounded head, lens eyes, ribbed legs) and a rover (lamp eyes, ear fins, two knobbly wheels).
// Parts that share a material are merged, so a whole robot costs only a handful of draw calls.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { C } from '../lib/palette.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const FLOOR = { walker: 0.7, rover: 0.5 } // from the robot's origin down to the ground

export const rbox = (w, h, d, r, x = 0, y = 0, z = 0) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)).translate(x, y, z)
export const tube = (r1, r2, h, axis, x = 0, y = 0, z = 0, n = 28) => { const g = new THREE.CylinderGeometry(r1, r2, h, n); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return g.translate(x, y, z) }
export const ball = (r, sx = 1, sy = 1, sz = 1, x = 0, y = 0, z = 0) => new THREE.SphereGeometry(r, 24, 18).scale(sx, sy, sz).translate(x, y, z)
export const ring = (R, r, axis = 'z', x = 0, y = 0, z = 0) => { const g = new THREE.TorusGeometry(R, r, 12, 32); if (axis === 'x') g.rotateY(Math.PI / 2); if (axis === 'y') g.rotateX(Math.PI / 2); return g.translate(x, y, z) }
export const fin = (w, h, d) => { // a swept ear
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w * 0.42, h * 0.55); s.lineTo(-w * 0.12, h); s.lineTo(-w * 0.42, h * 0.8); s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: d * 0.22, bevelThickness: d * 0.22, bevelSegments: 2 }).translate(0, 0, -d / 2)
}
export const merge = (list) => mergeGeometries(list.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); n.clearGroups(); return n }))
const both = (f) => [f(-1), f(1)]

const blueprint = {
  walker: () => ({
    head: {
      shell: [rbox(0.64, 0.46, 0.48, 0.19, 0, 0.23, 0), rbox(0.5, 0.33, 0.06, 0.03, 0, 0.23, 0.226)],
      trim: [rbox(0.535, 0.365, 0.06, 0.03, 0, 0.23, 0.215), ...both((s) => tube(0.105, 0.105, 0.05, 'x', s * 0.335, 0.23, 0))],
      metal: [...both((s) => tube(0.092, 0.092, 0.08, 'x', s * 0.345, 0.23, 0)), ...both((s) => ring(0.092, 0.012, 'x', s * 0.375, 0.23, 0)), tube(0.075, 0.09, 0.1, 'y', 0, -0.02, 0)],
      brass: both((s) => ring(0.082, 0.02, 'z', s * 0.125, 0.24, 0.262)),
      glow: both((s) => tube(0.066, 0.066, 0.02, 'x', s * 0.385, 0.23, 0)),
    },
    eyes: { y: 0.24, dark: both((s) => ball(0.074, 1, 1, 0.5, s * 0.125, 0, 0.262)), glow: both((s) => ball(0.019, 1, 1, 0.6, s * 0.125 + 0.024, 0.032, 0.294)) },
    body: {
      shell: [rbox(0.44, 0.38, 0.34, 0.12, 0, -0.24, 0), rbox(0.29, 0.22, 0.05, 0.025, 0, -0.235, 0.162), ...both((s) => ball(0.1, 0.95, 0.72, 1.45, s * 0.12, -0.632, 0.04))],
      trim: [rbox(0.315, 0.245, 0.05, 0.025, 0, -0.235, 0.153), ...both((s) => rbox(0.17, 0.025, 0.26, 0.01, s * 0.12, -0.688, 0.04))],
      metal: [...both((s) => tube(0.04, 0.04, 0.2, 'y', s * 0.12, -0.5, 0)), ...both((s) => ball(0.075, 1, 1, 1, s * 0.235, -0.12, 0)), ...[-0.45, -0.49, -0.53, -0.57].flatMap((y) => both((s) => ring(0.045, 0.014, 'y', s * 0.12, y, 0)))],
      glow: both((s) => rbox(0.075, 0.038, 0.02, 0.009, s * 0.07, -0.19, 0.19)),
    },
  }),
  rover: () => ({
    head: {
      shell: [rbox(0.44, 0.22, 0.3, 0.09, 0, 0.2, 0.02), ...both((s) => tube(0.125, 0.115, 0.2, 'z', s * 0.135, 0.2, 0.14))],
      dark: [rbox(0.075, 0.075, 0.06, 0.012, 0, 0.18, 0.2), ...both((s) => ring(0.108, 0.02, 'z', s * 0.135, 0.2, 0.238))],
      accent: both((s) => fin(0.13, 0.24, 0.045).rotateY(Math.PI / 2 - s * 0.25).rotateZ(-s * 0.18).translate(s * 0.2, 0.27, -0.04)),
      metal: [tube(0.07, 0.08, 0.12, 'y', 0, 0.07, 0)],
    },
    eyes: { y: 0.2, glow: both((s) => tube(0.098, 0.098, 0.02, 'z', s * 0.135, 0, 0.238)) },
    body: {
      shell: [rbox(0.46, 0.27, 0.4, 0.1, 0, -0.08, 0.02), rbox(0.34, 0.17, 0.34, 0.07, 0, -0.21, 0.05), ...both((s) => rbox(0.13, 0.13, 0.3, 0.05, s * 0.27, -0.12, -0.02))],
      trim: [rbox(0.468, 0.012, 0.408, 0.005, 0, -0.08, 0.02)],
      dark: both((s) => tube(0.026, 0.026, 0.03, 'z', s * 0.1, -0.2, 0.22)),
      metal: [tube(0.035, 0.035, 0.72, 'x', 0, -0.26, 0)],
    },
    wheels: {
      y: -0.26,
      tyre: both((s) => [ring(0.165, 0.062, 'x', s * 0.38, 0, 0), ...Array.from({ length: 36 }, (_, i) => { const a = Math.floor(i / 2) / 18 * 6.2832 + (i % 2) * 0.17; return new THREE.BoxGeometry(0.05, 0.03, 0.045).translate(0, 0.226, 0).rotateX(a).translate(s * 0.38 + (i % 2 ? 0.032 : -0.032), 0, 0) })]).flat(),
      shell: both((s) => [tube(0.05, 0.06, 0.11, 'x', s * 0.38, 0, 0), ...[0, 1, 2].map((i) => new THREE.BoxGeometry(0.05, 0.3, 0.06).rotateX(i * Math.PI / 3).translate(s * 0.38, 0, 0))]).flat(),
    },
  }),
}
const built = new Map()
const model = (type) => {
  if (!built.has(type)) {
    const out = {}
    for (const [group, mats] of Object.entries(blueprint[type]())) { out[group] = {}; for (const [k, v] of Object.entries(mats)) out[group][k] = Array.isArray(v) ? merge(v) : v }
    built.set(type, out)
  }
  return built.get(type)
}

const shared = new Map()
// `pool` keeps the materials of separate scenes apart
export function robotMaterials(color, accent = C.coral, pool = 'main') {
  const get = (key, make) => { const k = pool + key; if (!shared.has(k)) shared.set(k, make()); return shared.get(k) }
  return {
    shell: get('s' + color, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.18 })),
    trim: get('t' + color, () => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.42), roughness: 0.5 })),
    accent: get('a' + accent, () => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.45 })),
    metal: get('m', () => new THREE.MeshStandardMaterial({ color: '#d5dbe2', metalness: 1, roughness: 0.24 })),
    brass: get('b', () => new THREE.MeshStandardMaterial({ color: '#c79a5b', metalness: 1, roughness: 0.25 })),
    dark: get('d', () => new THREE.MeshPhysicalMaterial({ color: '#0c1018', roughness: 0.1, clearcoat: 1 })),
    tyre: get('y', () => new THREE.MeshStandardMaterial({ color: '#8d949c', roughness: 0.9 })),
    glow: get('g', () => new THREE.MeshBasicMaterial({ color: '#fffaf0' })),
  }
}

let armParts
export function makeRobot({ type = 'walker', color = C.pearl, accent, pool, arms = false } = {}) {
  const mats = robotMaterials(color, accent, pool), parts = model(type), root = new THREE.Group(), out = { root, type }
  for (const [name, group] of Object.entries(parts)) {
    const g = new THREE.Group(); g.position.y = group.y || 0
    for (const [k, geo] of Object.entries(group)) if (geo.isBufferGeometry) { const m = new THREE.Mesh(geo, mats[k]); m.castShadow = k !== 'glow'; g.add(m) }
    out[name] = g; (name === 'eyes' ? out.head : root).add(g)
  }
  if (arms) {
    armParts ||= { metal: merge([tube(0.035, 0.035, 0.2, 'y', 0, -0.09, 0), ring(0.05, 0.014, 'y', 0, -0.4, 0)]), shell: rbox(0.13, 0.24, 0.14, 0.055, 0, -0.28, 0), dark: merge([ball(0.05, 1, 1, 1, 0, -0.45, 0), rbox(0.022, 0.09, 0.03, 0.01, -0.03, -0.51, 0), rbox(0.022, 0.09, 0.03, 0.01, 0.03, -0.51, 0)]) }
    out.arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.26, -0.12, 0); for (const k in armParts) { const m = new THREE.Mesh(armParts[k], mats[k]); m.castShadow = true; g.add(m) } root.add(g); return g })
  }
  if (type === 'walker') { // little thrusters for flying
    const jet = new THREE.MeshBasicMaterial({ color: C.aqua, transparent: true, opacity: 0.75, depthWrite: false })
    out.jets = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.3, 14).rotateX(Math.PI).translate(0, -0.15, 0), jet); m.position.set(s * 0.12, -0.7, 0.02); m.visible = false; root.add(m); return m })
  }
  return out
}

// a four-fingered glove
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
