// The opening of the About page: thousands of particles flow along an infinity symbol, then gather into a portrait.
// Logo badges come out of the portrait and circle it. Everything is a function of the time `t`, so it can pause and replay.
import * as THREE from 'three'
import { clamp, ss, lerp, back } from '../lib/math.js'
import { C } from '../lib/palette.js'
import { TIMES, logos } from '../data/about.js'

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })

// reads the picture and turns its bright and dark spots into particle positions, 2 units high
async function sample(src, N) {
  const img = await load(src), c = document.createElement('canvas'); c.width = c.height = N
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, N, N)
  const px = x.getImageData(0, 0, N, N).data, home = [], info = []
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = (j * N + i) * 4, lum = px[k] / 255, a = px[k + 3] / 255, u = (i + Math.random() * 0.8) / N, v = (j + Math.random() * 0.8) / N
    const edge = Math.min(1, (1 - v) / 0.24) * Math.min(1, Math.min(u, 1 - u) / 0.1 + clamp((0.6 - v) * 4)) // the picture dissolves towards its edges
    if (a < 0.5 || Math.random() > edge) continue
    const head = Math.exp(-(((u - 0.5) / 0.17) ** 2 + ((v - 0.34) / 0.26) ** 2)) // rounder where the face is
    home.push(u * 2 - 1, 1 - v * 2, head * 0.32 + lum * 0.05 - 0.1); info.push(lum, Math.random(), Math.random(), Math.random())
  }
  return { home: new Float32Array(home), info: new Float32Array(info) }
}

export async function createPortrait(canvas, { base, box }) {
  // `box` is the area of the page that the portrait should fill; one particle for about every 2.6 screen pixels
  const fit = (r) => Math.min(r.height / 2.06, r.width / 2.5), N = Math.round(clamp((2 * fit(box) * Math.min(devicePixelRatio, 2)) / 2.6, 130, 310))
  const [dots, ...pictures] = await Promise.all([sample(`${base}about/portrait.webp`, N), ...logos.map((l) => load(`${base}about/${l.file}.webp`))])
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50), group = new THREE.Group(); scene.add(group)

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(dots.home, 3)); geo.setAttribute('info', new THREE.BufferAttribute(dots.info, 4))
  const U = { uT: { value: 0 }, uForm: { value: 0 }, uShow: { value: 0 }, uSize: { value: 1 }, uPtr: { value: new THREE.Vector3(9, 9, 0) }, uDark: { value: new THREE.Color(C.sky).multiplyScalar(0.34) }, uMid: { value: new THREE.Color(C.sky) }, uLight: { value: new THREE.Color('#fff6e8') } }
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `attribute vec4 info;uniform float uT,uForm,uShow,uSize;uniform vec3 uPtr;varying float vL,vA;
      void main(){float a=info.y*6.2832+uT*.5;
        vec3 flow=vec3(1.12*cos(a),.5*sin(2.*a),.5*sin(a))+(vec3(info.z,info.w,fract(info.z*7.3))-.5)*mix(.1,.34,info.w*info.w);
        float e=clamp(uForm*1.75-info.z*.4-length(position.xy)*.24,0.,1.);e=e*e*(3.-2.*e);
        vec3 p=mix(flow,position,e);float mid=e*(1.-e)*4.;
        p.xy+=vec2(-p.y,p.x)*mid*.32;p.z+=mid*(info.w-.3)*.9;
        p.z+=sin(uT*1.3+position.y*4.+position.x*2.)*.014*e;
        vec2 away=p.xy-uPtr.xy;float d=length(away),push=(1.-smoothstep(0.,.34,d))*uPtr.z*e;p.xy+=away/max(d,.001)*push*.13;p.z+=push*.3*info.z;
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        float L=mix(.62,info.x,e);vL=L;vA=uShow*mix(.75,1.,e);
        gl_PointSize=max(1.,uSize*mix(.62,(.5+.52*L)*(.92+.16*info.w),e)/-mv.z);}`,
    fragmentShader: `uniform vec3 uDark,uMid,uLight;varying float vL,vA;
      void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.34,d)*vA;if(a<.01)discard;
        vec3 k=vL<.45?mix(uDark,uMid,vL/.45):mix(uMid,uLight,smoothstep(.45,1.,vL));gl_FragColor=vec4(k,a);
        #include <colorspace_fragment>
      }`,
  }))
  points.frustumCulled = false; points.renderOrder = 10; group.add(points)

  const plane = new THREE.PlaneGeometry(1, 1)
  const badges = pictures.map((img) => {
    const map = new THREE.Texture(img); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.needsUpdate = true
    const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); group.add(m); return m
  })

  let W = 1, H = 1, unit = 1, mid = [0, 0]
  const resize = (stage, box) => {
    W = stage.width; H = stage.height; unit = fit(box); mid = [box.left - stage.left + box.width / 2, box.top - stage.top + box.height / 2]
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix()
    const z = 8, perPx = (2 * z * Math.tan(Math.PI / 12)) / H; cam.position.z = z
    group.scale.setScalar(unit * perPx); group.position.set((mid[0] - W / 2) * perPx, (H / 2 - mid[1]) * perPx, 0)
    U.uSize.value = ((2 * unit) / N) * 1.42 * z * renderer.getPixelRatio()
  }
  const goal = new THREE.Vector3(9, 9, 0), turn = new THREE.Vector2()
  const pointer = (x, y) => { goal.set((x - mid[0]) / unit, (mid[1] - y) / unit, 1) }
  const leave = () => { goal.z = 0 }

  // returns the number of the logo that is in front right now
  const frame = (t, dt) => {
    const near = 1 - Math.exp(-dt * 7)
    U.uPtr.value.lerp(goal, goal.z && U.uPtr.value.z < 0.02 ? 1 : near); if (!goal.z) U.uPtr.value.z = lerp(U.uPtr.value.z, 0, near)
    turn.x = lerp(turn.x, goal.z * clamp(goal.x, -2, 2) * 0.13, near * 0.5); turn.y = lerp(turn.y, goal.z * clamp(goal.y, -2, 2) * 0.07, near * 0.5)
    group.rotation.set(-turn.y, turn.x + Math.sin(t * 0.35) * 0.05, 0)
    U.uT.value = t; U.uShow.value = ss(0, 0.8, t); U.uForm.value = clamp((t - TIMES.gather) / 2.4)
    let front = -1, best = 0.4
    badges.forEach((m, i) => {
      const k = clamp((t - TIMES.logos - i * TIMES.logoEvery) / 1.1), out = back(k), a = Math.PI / 2 + (i / badges.length) * 6.2832 - Math.max(0, t - TIMES.logos) * 0.2, f = Math.sin(a) // f: 1 in front, -1 behind
      m.visible = k > 0.001; if (!m.visible) return
      m.position.set(Math.cos(a) * 1.1 * out, lerp(0.1, -0.3 - f * 0.4, out), lerp(0.4, f * 0.55, out))
      m.scale.setScalar(Math.max(0.001, out * lerp(0.25, 0.53, (f + 1) / 2)))
      m.rotation.set(0, (1 - ss(0, 1, k)) * 7 - group.rotation.y, 0); m.renderOrder = f > 0 ? 11 + f : f
      m.material.opacity = lerp(0.3, 1, ss(-0.5, 0.25, f))
      if (k > 0.8 && f > best) { best = f; front = i }
    })
    renderer.render(scene, cam)
    return front
  }
  return { resize, frame, pointer, leave, dispose: () => { scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.() }); renderer.dispose() } }
}
