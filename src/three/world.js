// The Three.js world. createWorld(canvas) is framework-free; React mounts it in <Scene />.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { CREW, C, INF, roadPoint, roadUp } from './config.js'
import { makeRoad } from './road.js'
import { makePerson } from './person.js'
import { makeBots } from './bots.js'
import { makeTv } from './tv.js'
import { makeRobot } from './robots.js'
import { clamp, ss, lerp, back } from '../lib/math.js'
import { chapterTone } from '../lib/palette.js'

export function createWorld(canvas, { calm = false } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 600
  const listeners = new AbortController(), { signal } = listeners
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 120)
  const pm = new THREE.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environmentIntensity = 0.5
  const sun = new THREE.DirectionalLight('#fff4e2', 2.5)
  sun.position.set(-4, 8, 6); sun.castShadow = true
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 })
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5
  scene.add(sun)
  // coloured rim lights lift the models off the dark backdrop
  for (const [c, n, x, y, z] of [[C.aqua, 2.6, 6, 3, -6], [C.coral, 2.2, -7, 1, -5]]) { const l = new THREE.DirectionalLight(c, n); l.position.set(x, y, z); scene.add(l) }

  /* backdrop: each chapter has its own colour world, revealed by its own wipe */
  const col = (h) => new THREE.Color(h)
  const worlds = [
    { hue: 1 }, { hue: 2, a: 1.72, b: 2.3, type: 0 }, { hue: 4, a: 3.55, b: 4.15, type: 2 }, { hue: 5, a: 5.75, b: 6.5, type: 3 },
  ].map((w) => { const { top, bot } = chapterTone(w.hue); return { ...w, top: col(top), bot: col(bot) } }) // hues from the golden-angle sequence
  const bgU = { uTA: { value: col('#000') }, uBA: { value: col('#000') }, uTB: { value: col('#000') }, uBB: { value: col('#000') }, uW: { value: 0 }, uType: { value: 0 }, uAsp: { value: 1 }, uTime: { value: 0 } }
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: bgU, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `varying vec2 vU;uniform vec3 uTA,uBA,uTB,uBB;uniform float uW,uType,uAsp,uTime;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 world(vec3 t,vec3 b,vec2 u){float g=length((u-vec2(.5,.42))*vec2(uAsp*.75,1.));return mix(b,t,smoothstep(0.,.8,g));}
      void main(){vec2 u=vU,c=(u-.5)*vec2(uAsp,1.);float e;
        if(uType<.5){float a=atan(c.y,c.x);float wob=.06*sin(a*5.+uTime)+.03*sin(a*9.-uTime*1.4);e=uW*(length(vec2(uAsp,1.))*.5+.15)-length(c)-wob*uW;}
        else if(uType<1.5){float n=7.,i=floor(u.x*n);float k=clamp(uW*1.7-i*.1,0.,1.);k=k*k*(3.-2.*k);e=k*1.02-(mod(i,2.)<.5?u.y:1.-u.y)-.01;}
        else if(uType<2.5){vec2 g=floor(c*9.);vec2 f=fract(c*9.)-.5;float d=(g.x/9./uAsp+.5)*.5+(g.y/9.+.5)*.5;e=(clamp(uW*2.-d,0.,1.)*1.0)-(abs(f.x)+abs(f.y));}
        else{e=uW*1.35-(1.-u.y)-.12*sin(u.x*5.+uTime*.8+uW*4.)*(1.-uW)-.08;}
        float aa=fwidth(e)+1e-4;float m=uW<=0.?0.:uW>=1.?1.:smoothstep(-aa,aa,e);
        vec3 k=mix(world(uTA,uBA,u),world(uTB,uBB,u),m);
        gl_FragColor=vec4(k,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)*.014;}`,
  }))
  bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg)

  const tv = makeTv({ scene, environment: scene.environment, small })

  /* desk scene */
  const GY = -1.5
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.2, color: '#000000' }))
  ground.rotation.x = -Math.PI / 2; ground.position.y = GY; ground.receiveShadow = true; scene.add(ground)
  const clay = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r })
  const desk = new THREE.Group(); desk.position.set(0, GY, 0); scene.add(desk)
  const bx = (w, h, d, x, y, z, m, p = desk) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b }
  const wood = clay(C.pearl), leg = clay(C.steel)
  bx(2.3, 0.08, 0.95, 0, 0.74, 0.72, wood)
  for (const x of [-1.05, 1.05]) for (const z of [0.34, 1.1]) bx(0.07, 0.7, 0.07, x, 0.35, z, leg)
  bx(0.6, 0.07, 0.55, 0, 0.42, 0, clay(C.teal)); bx(0.6, 0.7, 0.07, 0, 0.8, -0.3, clay(C.teal)); bx(0.1, 0.42, 0.1, 0, 0.21, 0, leg)
  bx(0.62, 0.03, 0.4, 0, 0.795, 0.66, clay(C.steel, 0.4)); bx(0.62, 0.4, 0.03, 0, 0.99, 0.9, clay(C.steel, 0.4)).rotation.x = 0.22
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.16, 24), clay(C.yellow)); mug.position.set(0.55, 0.86, 0.85); mug.castShadow = true; desk.add(mug)

  /* paper storm */
  const PN = small ? 108 : 150
  const pg = new THREE.PlaneGeometry(0.3, 0.42, 4, 4)
  { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 8) * 0.018 + p.getY(i) ** 2 * 0.25); pg.computeVertexNormals() }
  const papers = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 }), PN)
  papers.castShadow = true; papers.frustumCulled = false; scene.add(papers)
  const bots = makeBots({ scene, count: CREW, papers: PN, groundY: GY, looks: [{ type: 'rover', color: C.silver }, { color: C.aqua }, { color: C.yellow }, { color: C.sky }, { color: C.pink }, { type: 'rover', color: C.silver, accent: C.teal }] })
  const pc = [C.coral, C.aqua, C.yellow, C.sky, C.pink, C.pearl].map(col) // each bot collects its own colour
  const PD = Array.from({ length: PN }, (_, i) => {
    papers.setColorAt(i, pc[i % CREW])
    const f = (i * 0.618034) % 1, g = (i * 0.754877) % 1
    return { r: 0.95 + f * 2.4, y: g * 3.6, sp: 0.55 + ((i * 0.569) % 1) * 0.9, a: i * 2.4, g }
  })

  /* people */
  const hero = makePerson(); scene.add(hero.root)
  const looks = [
    { skin: '#f0c39b', hair: '#5a3018', top: C.yellow, legs: C.teal }, { skin: '#5e3a24', hair: '#0f0b10', top: C.pearl, legs: C.coral },
    { skin: '#c98b5b', hair: '#22161a', top: C.teal, legs: C.violet }, { skin: '#e2ab80', hair: '#8f8a90', top: C.violet, legs: C.sky },
    { skin: '#7b4b2d', hair: '#1b1420', top: C.yellow, legs: C.violet }, { skin: '#f2cba9', hair: '#c4622d', top: C.sky, legs: C.violet },
    { skin: '#a9693f', hair: '#1b1420', top: C.pearl, legs: C.teal },
  ]
  const crowd = looks.map((l, i) => { const p = makePerson(l); p.t = Math.PI / 4 + ((i + 1) / 8) * 6.2832; p.lane = (i % 3) * 0.45 - 0.45; scene.add(p.root); return p })
  const PAL = small ? 7 : 12
  const pals = Array.from({ length: PAL }, (_, i) => {
    const r = makeRobot({ type: 'rover', color: [C.pearl, C.pink, C.yellow, C.aqua][i % 4], accent: [C.coral, C.violet, C.coral, C.violet][i % 4] })
    r.t = Math.PI / 4 + ((i + 0.5) / PAL) * 6.2832; r.lane = i % 2 ? 0.55 : -0.55; scene.add(r.root); return r
  })

  /* three threads: a knot that opens into the infinity road */
  const SEG = small ? 260 : 420, RAD = small ? 8 : 12, strands = []
  const offs = [[-1.12, -0.32], [1.12, -0.32], [0, -0.96]]
  for (let k = 0; k < 3; k++) {
    const g = new THREE.BufferGeometry(), idx = []
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, b, a + 1, b, b + 1, a + 1) }
    g.setIndex(idx)
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * (RAD + 1) * 3), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((SEG + 1) * (RAD + 1) * 3), 3))
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.16, envMapIntensity: 1.7 }))
    m.frustumCulled = false; scene.add(m); strands.push(m)
  }
  const cA = [col(C.coral), col(C.sky), col(C.yellow)], cB = col(C.pearl)
  const pts = Array.from({ length: SEG + 1 }, () => new THREE.Vector3())
  const T = new THREE.Vector3(), Nn = new THREE.Vector3(), Bn = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(), w3 = new THREE.Vector3()
  let strandKey = ''
  // six robots, two per thread, each gripping a point on the outside of the knot
  const pullers = [C.pink, C.aqua, C.yellow, C.sky, C.pearl, C.coral].map((color) => { const r = makeRobot({ color, arms: true }); scene.add(r.root); return r })
  const grabs = pullers.map(() => -1), pts3 = pullers.map(() => new THREE.Vector3())
  const updateStrands = (open, thick, time) => {
    const spin = open < 1 ? time * 0.22 * (1 - open) : 0
    const key = open >= 1 ? 'o' + thick.toFixed(3) : ''
    if (key && key === strandKey) return
    strandKey = key
    const fresh = grabs[0] < 0
    strands.forEach((m, k) => {
      const ph = k * 2.1, r = thick * (k === 2 ? 0.17 : 0.13), cs = Math.cos(spin), sn = Math.sin(spin)
      for (let i = 0; i <= SEG; i++) {
        const t = Math.PI / 4 + (i / SEG) * 6.2832, far = Math.abs(i / SEG - 0.5) * 2 // 1 at the crown
        const o = ss(0, 1, clamp(open * 1.7 - (1 - far) * 0.35 - k * 0.17))
        const kx = (Math.sin(2 * t + ph) + 0.62 * Math.sin(5 * t + ph * 2)) * 1.12, ky = 0.2 + (Math.cos(3 * t + ph) + 0.6 * Math.sin(4 * t - ph)) * 0.98, kz = (Math.sin(3 * t + ph * 1.7) + 0.5 * Math.cos(7 * t)) * 0.95
        v.set(kx * cs - kz * sn, ky, kx * sn + kz * cs)
        roadPoint(t, w3).addScaledVector(roadUp(t, up), offs[k][1]); w3.z += offs[k][0]
        pts[i].copy(v).lerp(w3, o)
      }
      if (open < 0.02) for (const j of [k, k + 3]) { // spread the robots evenly around the knot, each on its own thread
        const a = 0.52 + j * 1.0472, ca = Math.cos(a), sa = Math.sin(a); let best = -1e9
        for (let i = 0; i < SEG; i += 2) { const q = pts[i].x * ca + (pts[i].y - 0.2) * sa - Math.abs(pts[i].x * sa - (pts[i].y - 0.2) * ca) * 0.6; if (q > best) { best = q; grabs[j] = i } }
        pts3[j].lerp(pts[grabs[j]], fresh ? 1 : 0.07)
      } else for (const j of [k, k + 3]) if (grabs[j] >= 0) pts3[j].lerp(pts[grabs[j]], 0.35)
      const P = m.geometry.attributes.position, Q = m.geometry.attributes.normal
      Nn.set(0, 0, 1)
      for (let i = 0; i <= SEG; i++) {
        T.copy(pts[i === SEG ? 1 : i + 1]).sub(pts[i === 0 ? SEG - 1 : i - 1]).normalize()
        Nn.addScaledVector(T, -Nn.dot(T)).normalize(); Bn.crossVectors(T, Nn)
        for (let j = 0; j <= RAD; j++) {
          const a = (j / RAD) * 6.2832, c = Math.cos(a), s = Math.sin(a), q = i * (RAD + 1) + j
          v.set(0, 0, 0).addScaledVector(Nn, c).addScaledVector(Bn, s)
          Q.setXYZ(q, v.x, v.y, v.z); P.setXYZ(q, pts[i].x + v.x * r, pts[i].y + v.y * r, pts[i].z + v.z * r)
        }
      }
      P.needsUpdate = Q.needsUpdate = true
      m.material.color.copy(cA[k]).lerp(cB, ss(0.2, 0.9, open))
    })
  }

  // three's lit programs always bind the shadow sampler, so every lit mesh must receive shadows
  scene.traverse((m) => { if (m.isMesh && m !== bg) m.receiveShadow = true })

  /* timelines, in scroll units */
  const heroPos = new THREE.Vector3(), heroRot = new THREE.Euler()
  const o = INF.O
  // s, camera position, target, horizontal shift of the subject on wide screens, distance factor for tall screens
  const camKeys = [
    [0, [0, 0, 8.4], [0, 0, 0], 0.205, 1.75], [0.45, [0, 0, 8.2], [0, 0, 0], 0.205, 1.75], [1.4, [1.2, 0.3, 6.6], [0, -0.2, 0], 0, 2], [1.75, [1.6, 0.6, 7], [0, -0.2, 0], 0, 2],
    [2.5, [4.2, 2.1, 9.6], [0, -0.2, 0], 0.19, 1.6], [3.55, [-2.6, 1.5, 9], [0, -0.35, 0], 0.19, 1.6],
    [4.4, [0, 0.4, 10.5], [0, 0.1, 0], 0.19, 1.6], [5.3, [-2, 1, 10], [0, 0.1, 0], 0.17, 1.6],
    [6.3, [-3.4, 1.3, 9], [-0.3, -0.7, 0], 0, 1.5], [7.4, [3, 1.6, 8.6], [0.9, -0.7, 0], 0, 1.5],
    [8.7, [o.x + 5, o.y + 8, 31], [o.x, o.y - 1.3, 0], 0, 2], [9.6, [o.x - 6, o.y + 5, 31], [o.x, o.y - 1.3, 0], 0, 2],
  ]
  const at = (keys, s) => { let i = 0; while (i < keys.length - 2 && s >= keys[i + 1][0]) i++; return [keys[i], keys[i + 1], clamp((s - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))] }

  let W, H, tall
  const resize = () => { W = innerWidth; H = canvas.clientHeight || innerHeight; tall = W <= 800 || W / H <= 1; renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75)); renderer.setSize(W, H, false); cam.aspect = W / H; bgU.uAsp.value = W / H }
  resize(); addEventListener('resize', resize, { signal })
  const ptr = new THREE.Vector2(0, 0), eye = new THREE.Vector2(0, 0), road = makeRoad(scene, small ? 240 : 360)
  addEventListener('pointermove', (e) => { ptr.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2) }, { passive: true, signal })
  document.documentElement.addEventListener('pointerleave', () => { ptr.set(0, 0) }, { signal })

  // Lower the resolution only while it really helps; displays capped at 30fps keep full quality.
  const perf = { t: 0, n: 0, prev: 0, ratio: 0, done: false }
  const tune = (dt) => {
    if (perf.done || document.hidden) return
    perf.t += dt; perf.n++
    if (perf.t < 1.6) return
    const ms = (perf.t / perf.n) * 1000, cur = renderer.getPixelRatio(); perf.t = perf.n = 0
    const set = (v) => { renderer.setPixelRatio(v); renderer.setSize(W, H, false) }
    if (perf.prev && ms > perf.prev * 0.88) { set(perf.ratio); perf.done = true; return }
    if (ms > 23 && cur > 0.8) { perf.prev = ms; perf.ratio = cur; set(Math.max(0.8, cur * 0.8)) } else perf.done = ms <= 23 ? false : true
  }
  let intro = 0, started = false
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), sc = new THREE.Vector3(), p1 = new THREE.Vector3(), tgt = new THREE.Vector3(), fwd = new THREE.Vector3(), rt = new THREE.Vector3()
  const onRoad = (obj, t, lane, h, scale, dir) => {
    roadPoint(t, obj.position); roadUp(t, up); obj.position.addScaledVector(up, h); obj.position.z += lane
    fwd.set(-INF.A * Math.sin(t), 2 * INF.B * Math.cos(2 * t), INF.C * Math.cos(t)).multiplyScalar(dir); fwd.addScaledVector(up, -fwd.dot(up)).normalize()
    obj.quaternion.setFromRotationMatrix(M.makeBasis(rt.crossVectors(up, fwd), up, fwd)); obj.scale.setScalar(scale)
  }

  const frame = (s, time, dt) => {
    const live = calm ? 0 : 1
    if (started && intro >= 1) tune(dt)
    time *= live
    if (started) intro = calm ? 1 : Math.min(1, intro + dt / 1.6)

    /* backdrop */
    let wi = 0; while (wi < worlds.length - 1 && s >= worlds[wi + 1].a) wi++
    const cur = worlds[wi], prev = worlds[Math.max(0, wi - 1)], wipe = wi ? clamp((s - cur.a) / (cur.b - cur.a)) : 1
    bgU.uTA.value.copy(prev.top); bgU.uBA.value.copy(prev.bot); bgU.uTB.value.copy(cur.top); bgU.uBB.value.copy(cur.bot)
    bgU.uW.value = wipe; bgU.uType.value = cur.type || 0; bgU.uTime.value = time

    /* camera */
    { const [a, b, t0] = at(camKeys, s), t = t0 * t0 * (3 - 2 * t0)
      cam.position.set(...a[1]).lerp(p1.set(...b[1]), t); tgt.set(...a[2]).lerp(p1.set(...b[2]), t)
      const top = 1 - ss(0.45, 1.3, s) // tall screens: the robot stands between the headline and the intro text
      const f = tall ? Math.max(1.8 * top, lerp(a[4], b[4], t) * clamp(0.56 / (W / H), 0.75, 1.25)) : Math.max(1, 1.45 / (W / H))
      cam.position.sub(tgt).multiplyScalar(f).add(tgt)
      cam.position.x += eye.x * 0.35 * live; cam.position.y += eye.y * 0.2 * live
      cam.lookAt(tgt)
      const sh = lerp(a[3], b[3], t)
      cam.setViewOffset(W, H, tall ? 0 : -sh * W, tall ? lerp(sh * 0.62, -0.035, top) * H : 0, W, H) }
    cam.updateMatrixWorld()
    eye.lerp(ptr, 1 - Math.exp(-dt * 5))

    /* the first agent, then its helpers */
    const hold = 1 - ss(0.9, 1.5, s), leave = ss(1.45, 1.62, s)
    heroPos.set(0, Math.sin(time * 1.3) * 0.04 + (1 - ss(0, 0.7, intro)) * 3 + leave * 0.4, 0)
    heroRot.set(-eye.y * 0.12 * hold, eye.x * 0.3 * hold + (1 - ss(0.1, 1, intro)) * 2.4 + leave * 1.6, 0)
    tv.update(renderer, { s, time, scale: back(intro / 0.6) * (1 - leave), ptr: eye, position: heroPos, rotation: heroRot })
    bots.update(s, time, cam.position, back((s - 1.5) / 0.4) * (1 - ss(3.5, 3.75, s)))

    /* desk and paper */
    const deskIn = back((s - 1.85) / 0.55) * (1 - ss(3.6, 3.95, s))
    desk.visible = deskIn > 0.01; desk.scale.setScalar(Math.max(0.001, deskIn))
    papers.visible = s > 1.7 && s < 4
    if (papers.visible) {
      const inn = ss(1.75, 2.4, s), out = ss(3.55, 3.95, s)
      PD.forEach((d, i) => {
        const a = d.a + time * d.sp * 1.1 + Math.min(s, 2.6) * 1.5
        p1.set(Math.cos(a) * d.r, GY + 0.15 + d.y + Math.sin(a * 2 + d.a) * 0.15, Math.sin(a) * d.r)
        Q.setFromEuler(E.set(a * 1.3 + d.a, a, d.a + a * 0.7))
        const k = bots.carry(i, p1, Q) // storm, then hands, then stack
        p1.y -= out * 0.2
        const z = inn * (1 - out) * clamp(inn * 2 - d.g); papers.setMatrixAt(i, M.compose(p1, Q, sc.set(z, z, lerp(1, 0.1, k) * z)))
      })
      papers.instanceMatrix.needsUpdate = true
    }

    /* the person: overwhelmed, relieved, then crossing */
    const r = hero.root
    if (s < 5) {
      const sz = back((s - 1.8) / 0.5) * (1 - ss(3.6, 3.95, s)), calmD = ss(2.8, 3.3, s)
      r.visible = sz > 0.01; r.scale.setScalar(Math.max(0.001, sz)); r.position.set(0, GY, 0); r.rotation.set(0, 0, 0)
      hero.pose({ sit: 1, type: 1 - calmD * 0.35, slump: 1 - calmD, look: lerp(0.35, -0.12, calmD), time })
    } else {
      const sz = back((s - 5.95) / 0.4); r.visible = sz > 0.01
      const t = Math.PI / 4 + 0.13 - (s - 6.1) * 0.13
      onRoad(r, t, 0.1, 0, Math.max(0.001, sz * 0.92), -1); hero.pose({ walk: s * 17, look: -0.08, time })
    }
    const cz = ss(6.3, 7, s)
    crowd.forEach((p, i) => { p.root.visible = cz > 0.01; if (cz > 0.01) { onRoad(p.root, p.t - time * 0.018 - s * 0.05, p.lane, 0, cz * 0.92, -1); p.pose({ walk: time * 4 + s * 8 + i, time }) } })
    pals.forEach((g) => { g.root.visible = cz > 0.01; if (cz > 0.01) { onRoad(g.root, g.t - time * 0.024 - s * 0.05, g.lane, 0.5 * 0.85 * cz, cz * 0.85, -1); g.wheels.rotation.x = time * 2.2 + s * 6 } })

    /* threads */
    const thick = ss(3.85, 4.4, s)
    strands.forEach((m) => { m.visible = thick > 0.01 })
    if (thick > 0.01) updateStrands(clamp((s - 4.9) / 1.2), thick, time)
    road.set(ss(5.55, 6.7, s))
    // each robot holds on to one thread and flies off with it until the knot is undone
    const tug = back((s - 4) / 0.4) * (1 - ss(5.8, 6.2, s))
    pullers.forEach((r, k) => {
      r.root.visible = tug > 0.01; if (!r.root.visible) return
      const g = grabs[k]; if (g < 0) return
      p1.copy(pts3[k]); w3.copy(p1); w3.y -= 0.2; w3.normalize()
      r.root.position.copy(p1).addScaledVector(w3, 0.5 + Math.sin(time * 5 + k) * 0.05); r.root.position.z += 0.25; r.root.scale.setScalar(tug * 0.85)
      r.root.lookAt(tgt.x + (cam.position.x - tgt.x) * 0.45, r.root.position.y + 0.1, cam.position.z * 0.4); r.root.rotateZ(-w3.x * 0.28)
      r.arms.forEach((a, j) => { a.rotation.set(-1.5 + Math.sin(time * 5 + k) * 0.15, 0, (j ? 1 : -1) * 0.15) })
      r.jets.forEach((m, j) => { m.visible = true; m.scale.y = 1 + 0.4 * Math.sin(time * 36 + j + k) })
    })

    const gsh = ss(1.9, 2.3, s) * (1 - ss(3.6, 3.95, s))
    ground.visible = gsh > 0.01; ground.material.opacity = 0.55 * gsh
    renderer.render(scene, cam)
  }

  return {
    frame,
    ready: () => renderer.compileAsync(scene, cam).catch(() => {}),
    begin: () => { started = true },
    dispose: () => {
      listeners.abort(); tv.dispose()
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.() })
      scene.environment?.dispose(); pm.dispose(); renderer.dispose()
    },
  }
}
