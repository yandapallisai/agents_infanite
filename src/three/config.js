import * as THREE from 'three'

export { C } from '../lib/palette.js'
export const CREW = 6
// the hero TV: head W x H x D, screen w x h, sy = screen offset
export const TV = { W: 3.95, H: 2.8, D: 1.2, w: 3.54, h: 2.16, sy: 0.15, scale: 0.86, y: 0 }

// The infinity road. t = PI/4 is the crown of the right loop, which first reads as a bridge.
export const INF = { A: 9.6, B: 4.4, C: 1.75, O: new THREE.Vector3() }
INF.O.set(-Math.SQRT1_2 * INF.A, -1 - INF.B, -Math.SQRT1_2 * INF.C)
export function roadPoint(t, out) { return out.set(INF.A * Math.cos(t), INF.B * Math.sin(2 * t), INF.C * Math.sin(t)).add(INF.O) }
export function roadUp(t, out) { return out.set(2 * INF.B * Math.cos(2 * t), INF.A * Math.sin(t), 0).normalize() }
