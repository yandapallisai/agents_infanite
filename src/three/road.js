import * as THREE from 'three'
import { C, INF, roadPoint, roadUp } from './config.js'

// A smooth road with glowing edge lines, laid outward from the crown of the bridge.
export function makeRoad(scene, seg) {
  const root = new THREE.Group(); scene.add(root)
  const p = new THREE.Vector3(), u = new THREE.Vector3()
  const strip = (lines, material, dash) => { // lines: pairs of [lane, height] with a normal sign
    const pos = [], nor = [], idx = []
    for (const [a, b, n] of lines) for (let i = 0; i <= seg; i++) {
      const t = Math.PI / 4 - Math.PI + (i / seg) * 2 * Math.PI; roadPoint(t, p); roadUp(t, u)
      for (const [lane, h] of [a, b]) { pos.push(p.x + u.x * h, p.y + u.y * h, p.z + lane); if (n === 0) nor.push(0, 0, Math.sign(lane)); else nor.push(u.x * n, u.y * n, 0) }
    }
    for (let i = 0; i < seg; i++) lines.forEach((_, l) => { const a = (l * (seg + 1) + i) * 2, off = dash && i % 6 > 2; off ? idx.push(a, a, a, a, a, a) : idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) })
    const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
    material.side = THREE.DoubleSide; const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.userData.per = lines.length * 6; root.add(m)
  }
  strip([[[-1.05, 0], [1.05, 0], 1], [[-1.05, -0.16], [1.05, -0.16], -1], [[-1.05, 0], [-1.05, -0.16], 0], [[1.05, 0], [1.05, -0.16], 0]], new THREE.MeshStandardMaterial({ color: C.slate, roughness: 0.55, metalness: 0.2 }))
  strip([[[-0.95, 0.012], [-0.88, 0.012], 1], [[0.88, 0.012], [0.95, 0.012], 1]], new THREE.MeshBasicMaterial({ color: C.aqua }))
  strip([[[-0.035, 0.012], [0.035, 0.012], 1]], new THREE.MeshBasicMaterial({ color: '#ffd98a' }), true)
  const set = (amount) => { root.visible = amount > 0.002; const n = Math.round((seg / 2) * amount); for (const m of root.children) m.geometry.setDrawRange((seg / 2 - n) * m.userData.per, n * 2 * m.userData.per) }
  return { root, set, length: INF.A }
}
