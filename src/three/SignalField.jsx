import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { field, useMedia, reducedMotion } from '../lib/store'
import { snoise } from './glsl'
import { useRoomEnvironment, damp } from './env'

/*
  One particle system that morphs between shapes as you move through the site:
  0 core sphere (hero) · 1 double helix (about) · 2 wave field (work)
  3 spiral galaxy (experience) · 4 lattice (toolkit) · 5 ring (contact) · 6 sphere, small (case study)
*/
const GEO = [0, 1, 2, 3, 4, 5, 0]
const LAYOUT = [
  { p: [2.3, 0.05, 0], r: [0, 0, 0], s: 1, a: 1, w: 0, core: 1 },
  { p: [3.6, 0, -1], r: [0, 0, 0.32], s: 0.95, a: 0.75, w: 0, core: 0 },
  { p: [0, -2.4, -1], r: [0.34, 0, 0], s: 1, a: 0.85, w: 1, core: 0 },
  { p: [-3.4, 0.3, -1.5], r: [0.95, 0, 0.35], s: 1, a: 0.7, w: 0, core: 0 },
  { p: [0, 0, -3.5], r: [0.5, 0.6, 0], s: 1.15, a: 0.3, w: 0, core: 0 },
  { p: [0, 0.15, -1], r: [0.15, 0, 0], s: 1.12, a: 0.95, w: 0, core: 0 },
  { p: [3.6, 1.5, -2.5], r: [0, 0, 0], s: 0.7, a: 0.55, w: 0, core: 0 },
]

function buildShapes(N) {
  const rand = new Float32Array(N)
  const shapes = Array.from({ length: 6 }, () => new Float32Array(N * 3))
  const [sphere, helix, wave, galaxy, lattice, ring] = shapes
  const golden = Math.PI * (3 - Math.sqrt(5))
  const grid = Math.ceil(Math.sqrt(N * 1.8))
  const gridZ = Math.ceil(N / grid)
  const R = Math.random
  for (let i = 0; i < N; i++) {
    rand[i] = R()
    const i3 = i * 3

    // sphere (fibonacci)
    const y = 1 - (i / (N - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const th = golden * i
    const sr = 2.35 * (0.965 + R() * 0.07)
    sphere[i3] = Math.cos(th) * rad * sr
    sphere[i3 + 1] = y * sr
    sphere[i3 + 2] = Math.sin(th) * rad * sr

    // double helix with rungs and a halo
    const k = i % 6
    const t = R()
    const turns = Math.PI * 7
    const j = () => (R() - 0.5) * 0.12
    if (k < 3) {
      const a = t * turns + (k % 2) * Math.PI
      helix[i3] = Math.cos(a) * 1.15 + j()
      helix[i3 + 1] = (t - 0.5) * 7.5 + j()
      helix[i3 + 2] = Math.sin(a) * 1.15 + j()
    } else if (k < 5) {
      const tq = Math.round(t * 34) / 34
      const aq = tq * turns
      const s = R() * 2 - 1
      helix[i3] = Math.cos(aq) * 1.15 * s
      helix[i3 + 1] = (tq - 0.5) * 7.5
      helix[i3 + 2] = Math.sin(aq) * 1.15 * s
    } else {
      const a = R() * Math.PI * 2
      const r = 1.7 + R() * 0.9
      helix[i3] = Math.cos(a) * r
      helix[i3 + 1] = (R() - 0.5) * 8
      helix[i3 + 2] = Math.sin(a) * r
    }

    // wave field (grid)
    const gx = i % grid
    const gz = Math.floor(i / grid)
    wave[i3] = (gx / (grid - 1) - 0.5) * 17
    wave[i3 + 1] = 0
    wave[i3 + 2] = (gz / Math.max(1, gridZ - 1) - 0.5) * 9

    // spiral galaxy
    const gr = Math.pow(R(), 1.5) * 4.2 + 0.12
    const branch = ((i % 4) / 4) * Math.PI * 2
    const jit = (v) => Math.pow(R(), 3) * (R() < 0.5 ? 1 : -1) * v * gr * 0.4
    galaxy[i3] = Math.cos(branch + gr * 1.2) * gr + jit(1)
    galaxy[i3 + 1] = jit(0.4)
    galaxy[i3 + 2] = Math.sin(branch + gr * 1.2) * gr + jit(1)

    // lattice: points along the edges of a 3D grid
    const G = 6
    const S = 4.4
    const c = [Math.floor(R() * G), Math.floor(R() * G), Math.floor(R() * G)]
    const ax = i % 3
    c[ax] = Math.floor(R() * (G - 1)) + R()
    lattice[i3] = (c[0] / (G - 1) - 0.5) * S
    lattice[i3 + 1] = (c[1] / (G - 1) - 0.5) * S
    lattice[i3 + 2] = (c[2] / (G - 1) - 0.5) * S

    // ring (torus) + faint outer orbit
    const ta = R() * Math.PI * 2
    const tb = R() * Math.PI * 2
    const outer = rand[i] < 0.12
    const RR = outer ? 3.75 : 2.7
    const rr = outer ? 0.04 : 0.32 * (0.6 + 0.4 * R())
    ring[i3] = (RR + rr * Math.cos(tb)) * Math.cos(ta)
    ring[i3 + 1] = (RR + rr * Math.cos(tb)) * Math.sin(ta)
    ring[i3 + 2] = rr * Math.sin(tb)
  }
  return { rand, shapes }
}

const vertex = /* glsl */ `
attribute vec3 aTo;
attribute float aRand;
uniform float uTime, uProgress, uSize, uPR, uWave, uNoise, uIntro, uVel, uScan;
uniform vec3 uMouse, uColA, uColB, uColC;
uniform vec4 uShock[4];
varying float vAlpha;
varying float vGlow;
varying vec3 vColor;
${snoise}
void main(){
  float t = clamp((uProgress - aRand * 0.35) / 0.65, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 pos = mix(position, aTo, t);
  float fly = sin(t * 3.14159);
  pos += vec3(snoise(pos * 0.45 + aRand * 10.0), snoise(pos * 0.45 + 20.0), snoise(pos * 0.45 + 40.0)) * fly * 0.7;
  float n = snoise(pos * 0.55 + uTime * 0.16);
  pos += normalize(pos + 0.0001) * n * 0.12 * uNoise;
  pos.y += uWave * (sin(pos.x * 0.85 + uTime * 0.9) * cos(pos.z * 0.8 + uTime * 0.6) * 0.5 + n * 0.18);

  // intro: start scattered far out, implode into the shape
  float intro = smoothstep(aRand * 0.45, aRand * 0.45 + 0.55, uIntro);
  vec3 scatter = normalize(pos + vec3(snoise(pos + 3.0), snoise(pos + 7.0), snoise(pos + 11.0)) * 0.6) * (6.0 + aRand * 9.0);
  pos = mix(scatter, pos, intro);

  // scan band sweeping through the shape
  float band = mod(uTime * 0.32, 5.0) - 2.5;
  float scan = exp(-pow((pos.y * 0.42 - band) * 7.0, 2.0)) * uScan;

  vec4 world = modelMatrix * vec4(pos, 1.0);

  // pointer: push away + swirl
  vec2 d = world.xy - uMouse.xy;
  float dl = length(d) + 0.0001;
  float f = smoothstep(1.8, 0.0, dl);
  world.xy += (d / dl) * f * 0.55 + vec2(-d.y, d.x) / dl * f * 0.45;
  world.z += f * 0.5;

  // click shockwaves
  float shock = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 sk = uShock[i];
    if (sk.w <= 0.0) continue;
    vec2 sd = world.xy - sk.xy;
    float r = length(sd) + 0.0001;
    float b = exp(-pow((r - sk.z * 7.0) * 1.5, 2.0)) * sk.w;
    world.xy += (sd / r) * b * 0.7;
    world.z += b * 1.4;
    shock += b;
  }

  // scroll smear for depth
  world.y += uVel * (aRand - 0.5) * 1.6;

  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  float size = uSize * (0.5 + aRand * 0.95) * (1.0 + f * 1.4 + shock * 1.6 + scan * 0.9) * (0.6 + 0.4 * intro);
  gl_PointSize = size * uPR * (6.0 / -mv.z);
  vColor = aRand > 0.9 ? uColB : (aRand < 0.045 ? uColC : uColA);
  vColor = mix(vColor, uColB, clamp(f * 0.85 + shock + scan * 0.8, 0.0, 1.0));
  vGlow = clamp(shock + scan, 0.0, 1.5);
  vAlpha = (0.3 + 0.7 * fract(aRand * 7.31)) * (0.75 + 0.25 * n) * intro;
}
`

const fragment = /* glsl */ `
uniform float uAlpha;
varying float vAlpha;
varying float vGlow;
varying vec3 vColor;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  if (a < 0.01) discard;
  float core = exp(-d * d * 60.0);
  gl_FragColor = vec4(vColor * (1.0 + core * (0.5 + vGlow)), a * vAlpha * uAlpha * (1.0 + vGlow * 0.8));
  #include <colorspace_fragment>
}
`

// Where the hero core sits, as a fraction of the visible area (also used for hit-testing clicks)
export const HERO_SPOT = { desktop: [0.29, 0.0], mobile: [0, 0.24] }

function layoutFor(index, mobile, vp) {
  const L = LAYOUT[index] || LAYOUT[0]
  if (index === 0 && vp) {
    const [fx, fy] = mobile ? HERO_SPOT.mobile : HERO_SPOT.desktop
    return { ...L, p: [vp.width * fx, vp.height * fy, mobile ? -1.5 : 0], s: mobile ? 0.55 : 0.92 }
  }
  if (!mobile) return L
  return {
    ...L,
    p: [L.p[0] * 0.12, index === 0 ? 0.2 : L.p[1] * 0.6, L.p[2] - 1.5],
    s: L.s * (index === 0 ? 0.6 : 0.72),
    a: L.a * 0.8,
  }
}

function Particles({ count, mobile }) {
  const { rand, shapes } = useMemo(() => buildShapes(count), [count])
  const outer = useRef()
  const inner = useRef()
  const st = useRef({ geoTo: 0, progress: 1, mouse: new THREE.Vector2() })
  const { viewport, gl } = useThree()

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(shapes[0].slice(), 3))
    g.setAttribute('aTo', new THREE.BufferAttribute(shapes[0].slice(), 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
    return g
  }, [shapes, rand])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 1 },
          uSize: { value: mobile ? 2.6 : 2.3 },
          uPR: { value: Math.min(gl.getPixelRatio(), 2) },
          uWave: { value: 0 },
          uNoise: { value: 1 },
          uAlpha: { value: 0 },
          uIntro: { value: 0 },
          uVel: { value: 0 },
          uScan: { value: 1 },
          uShock: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) },
          uMouse: { value: new THREE.Vector3(99, 99, 0) },
          uColA: { value: new THREE.Color('#EDE8DF') },
          uColB: { value: new THREE.Color('#FF4D1F') },
          uColC: { value: new THREE.Color('#A9B8FF') },
        },
      }),
    [gl, mobile],
  )

  const slow = reducedMotion() ? 0.25 : 1

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05)
    const s = st.current
    const u = material.uniforms
    const target = field.target
    const geoIdx = GEO[target] ?? 0

    // Start a new morph: freeze the current blend into `position`, load new target
    if (geoIdx !== s.geoTo) {
      const from = geometry.attributes.position.array
      const to = geometry.attributes.aTo.array
      const p = s.progress
      for (let i = 0; i < count; i++) {
        let t = Math.min(1, Math.max(0, (p - rand[i] * 0.35) / 0.65))
        t = t * t * (3 - 2 * t)
        const i3 = i * 3
        from[i3] += (to[i3] - from[i3]) * t
        from[i3 + 1] += (to[i3 + 1] - from[i3 + 1]) * t
        from[i3 + 2] += (to[i3 + 2] - from[i3 + 2]) * t
      }
      to.set(shapes[geoIdx])
      geometry.attributes.position.needsUpdate = true
      geometry.attributes.aTo.needsUpdate = true
      s.geoTo = geoIdx
      s.progress = 0
    }
    s.progress = Math.min(1, s.progress + dt / 1.9)

    const L = layoutFor(target, mobile, viewport)
    const o = outer.current
    if (!s.placed) {
      o.position.set(L.p[0], L.p[1], L.p[2])
      o.scale.setScalar(L.s)
      s.placed = true
    }
    // in the hero, the whole system drifts toward the viewer as you scroll out
    const push = target === 0 ? field.hero : 0
    o.position.x = damp(o.position.x, L.p[0] - push * L.p[0] * 0.25, 2.2, dt)
    o.position.y = damp(o.position.y, L.p[1], 2.2, dt)
    o.position.z = damp(o.position.z, L.p[2] + push * 1.2, 2.2, dt)
    o.rotation.x = damp(o.rotation.x, L.r[0] + field.pointer.y * 0.12, 2, dt)
    o.rotation.z = damp(o.rotation.z, L.r[2], 2, dt)
    o.rotation.y = damp(o.rotation.y, L.r[1] + field.pointer.x * 0.18, 2, dt)
    o.scale.setScalar(damp(o.scale.x, L.s, 2.2, dt))
    inner.current.rotation.y += dt * 0.07 * slow * (L.w ? 0 : 1)

    const sv = field.scrollVel
    const vel = Math.min(Math.abs(sv) / 40, 1)
    u.uTime.value += dt * slow * (1 + vel * 2)
    u.uProgress.value = s.progress
    u.uAlpha.value = damp(u.uAlpha.value, L.a, 1.6, dt)
    u.uWave.value = damp(u.uWave.value, L.w, 2, dt)
    u.uNoise.value = damp(u.uNoise.value, 1 + vel * 2.5, 3, dt)
    u.uVel.value = damp(u.uVel.value, Math.max(-1, Math.min(1, sv / 60)) * slow, 4, dt)
    u.uScan.value = damp(u.uScan.value, target === 0 ? 1 : 0.55, 2, dt)
    if (field.ready) u.uIntro.value = Math.min(1, u.uIntro.value + dt / 2.4)

    s.mouse.set((field.pointer.x * viewport.width) / 2, (field.pointer.y * viewport.height) / 2)
    u.uMouse.value.x = damp(u.uMouse.value.x, s.mouse.x, 6, dt)
    u.uMouse.value.y = damp(u.uMouse.value.y, s.mouse.y, 6, dt)

    // shockwaves: ndc -> world plane at z=0
    const now = performance.now()
    for (let i = 0; i < 4; i++) {
      const sk = field.shocks[i]
      const v = u.uShock.value[i]
      const age = sk ? (now - sk.t) / 1000 : 9
      if (!sk || age > 2.2) {
        v.w = 0
        continue
      }
      v.set((sk.x * viewport.width) / 2, (sk.y * viewport.height) / 2, age, Math.exp(-age * 1.5) * slow)
    }
  })

  return (
    <group ref={outer}>
      <group ref={inner}>
        <points geometry={geometry} material={material} frustumCulled={false} />
      </group>
      <Core />
    </group>
  )
}

/* Deep warp streaks: faint stars that stretch into lines as you scroll fast */
const warpVertex = /* glsl */ `
attribute float aEnd;
attribute float aSeed;
uniform float uTravel, uLen, uPR;
varying float vFade;
void main(){
  vec3 p = position;
  p.z = mod(p.z + uTravel, 34.0) - 30.0;
  p.z -= aEnd * uLen * (0.4 + aSeed);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vFade = smoothstep(-30.0, -18.0, p.z) * (1.0 - smoothstep(0.0, 3.0, p.z)) * (0.35 + aSeed * 0.65);
}
`
const warpFragment = /* glsl */ `
uniform float uOpacity;
uniform vec3 uColor;
varying float vFade;
void main(){
  gl_FragColor = vec4(uColor, vFade * uOpacity);
  #include <colorspace_fragment>
}
`

function Warp({ count }) {
  const { geometry, material } = useMemo(() => {
    const pos = new Float32Array(count * 6)
    const end = new Float32Array(count * 2)
    const seed = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 2.5 + Math.pow(Math.random(), 0.7) * 16
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r * 0.62
      const z = Math.random() * 34 - 30
      const sd = Math.random()
      pos.set([x, y, z, x, y, z], i * 6)
      end.set([0, 1], i * 2)
      seed.set([sd, sd], i * 2)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      vertexShader: warpVertex,
      fragmentShader: warpFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTravel: { value: 0 },
        uLen: { value: 0.05 },
        uOpacity: { value: 0 },
        uPR: { value: 1 },
        uColor: { value: new THREE.Color('#EDE8DF') },
      },
    })
    return { geometry: g, material: m }
  }, [count])

  const slow = reducedMotion() ? 0.2 : 1

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05)
    const u = material.uniforms
    const vel = Math.min(Math.abs(field.scrollVel) / 30, 1.4)
    u.uTravel.value += dt * (0.5 + vel * 26) * slow * Math.sign(field.scrollVel || 1)
    u.uLen.value = damp(u.uLen.value, 0.04 + vel * 3.2 * slow, 5, dt)
    u.uOpacity.value = damp(u.uOpacity.value, field.ready ? 0.2 + vel * 0.38 : 0, 3, dt)
    u.uColor.value.lerpColors(WARP_A, WARP_B, Math.min(vel, 1))
  })

  return <lineSegments geometry={geometry} material={material} frustumCulled={false} />
}
const WARP_A = new THREE.Color('#EDE8DF')
const WARP_B = new THREE.Color('#FF7A52')

// Liquid iridescent core that only lives in the hero, with orbiting rings
function Core() {
  const group = useRef()
  const mesh = useRef()
  const rings = useRef([])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uAmp: { value: 1 } }), [])
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: '#141113',
      metalness: 1,
      roughness: 0.2,
      iridescence: 1,
      iridescenceIOR: 1.7,
      iridescenceThicknessRange: [180, 820],
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime
      shader.uniforms.uAmp = uniforms.uAmp
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime; uniform float uAmp;
          ${snoise}
          float disp(vec3 p){ return snoise(p * 0.95 + uTime * 0.2) * 0.17 * uAmp + snoise(p * 2.2 - uTime * 0.3) * 0.025 * uAmp; }`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `vec3 n0 = normalize(position);
          vec3 tA = normalize(abs(n0.y) > 0.99 ? cross(n0, vec3(1.0, 0.0, 0.0)) : cross(n0, vec3(0.0, 1.0, 0.0)));
          vec3 tB = cross(n0, tA);
          float e = 0.012;
          vec3 p0 = position + n0 * disp(position);
          vec3 qa = position + tA * e; vec3 pA = qa + normalize(qa) * disp(qa);
          vec3 qb = position + tB * e; vec3 pB = qb + normalize(qb) * disp(qb);
          vec3 objectNormal = normalize(cross(pA - p0, pB - p0));`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(position) * disp(position);')
    }
    return m
  }, [uniforms])

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.05, 40), [])
  const ringDefs = useMemo(
    () => [
      { r: 1.55, tube: 0.005, color: '#FF4D1F', tilt: [1.15, 0.2, 0], speed: 0.55, op: 0.75 },
      { r: 1.9, tube: 0.0035, color: '#A9B8FF', tilt: [1.4, -0.55, 0.3], speed: -0.38, op: 0.5 },
      { r: 2.25, tube: 0.0025, color: '#EDE8DF', tilt: [0.9, 0.7, -0.2], speed: 0.24, op: 0.28 },
    ],
    [],
  )
  const slow = reducedMotion() ? 0.25 : 1

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05)
    const L = LAYOUT[field.target] || LAYOUT[0]
    const g = group.current
    const pulseAge = (performance.now() - field.pulse) / 1000
    const pulse = field.pulse && pulseAge < 1.2 ? Math.sin(Math.min(pulseAge / 1.2, 1) * Math.PI) : 0
    const intro = field.ready ? 1 : 0
    const want = L.core ? (1 + field.hero * 0.18) * intro * 0.92 : 0.0001
    const s = damp(g.scale.x, want, 3, dt)
    g.scale.setScalar(s)
    g.visible = s > 0.002
    const m = mesh.current
    m.rotation.y += dt * (0.15 + pulse * 2) * slow
    m.rotation.x = damp(m.rotation.x, field.pointer.y * 0.4, 2, dt)
    uniforms.uTime.value += dt * slow * (1 + pulse * 3)
    const near = Math.max(0, 1 - Math.hypot(field.pointer.x - field.spot[0], field.pointer.y - field.spot[1]) * 2.2)
    uniforms.uAmp.value = damp(uniforms.uAmp.value, 1 + near * 0.9 + pulse * 1.6, 5, dt)

    rings.current.forEach((r, i) => {
      if (!r) return
      const d = ringDefs[i]
      r.rotation.z += dt * d.speed * slow * (1 + pulse * 4)
      r.rotation.x = d.tilt[0] + field.pointer.y * 0.25 + field.hero * 0.4
      r.rotation.y = d.tilt[1] + field.pointer.x * 0.3
      const rs = 1 + pulse * 0.25 + field.hero * 0.12 * (i + 1)
      r.scale.setScalar(rs)
    })
  })

  return (
    <group ref={group}>
      <mesh ref={mesh} geometry={geometry} material={material} />
      {ringDefs.map((d, i) => (
        <group key={i} ref={(el) => (rings.current[i] = el)} rotation={d.tilt}>
          <mesh>
            <torusGeometry args={[d.r, d.tube, 8, 220]} />
            <meshBasicMaterial color={d.color} transparent opacity={d.op} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh position={[d.r, 0, 0]}>
            <sphereGeometry args={[0.045 - i * 0.008, 16, 16]} />
            <meshBasicMaterial color={d.color} />
          </mesh>
          <mesh position={[-d.r * Math.cos(2.1), -d.r * Math.sin(2.1), 0]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshBasicMaterial color="#EDE8DF" transparent opacity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Scene({ mobile }) {
  useRoomEnvironment(0.55)
  const [fx, fy] = mobile ? HERO_SPOT.mobile : HERO_SPOT.desktop
  field.spot = [fx * 2, fy * 2]
  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[3.5, 2.5, 3]} intensity={40} color="#FF4D1F" />
      <pointLight position={[-3, -2, 2.5]} intensity={22} color="#A9B8FF" />
      <Warp count={mobile ? 260 : 650} />
      <Particles count={mobile ? 4200 : 9000} mobile={mobile} />
    </>
  )
}

/* Compiles every shader in parallel (KHR_parallel_shader_compile) before the first
   frame is drawn, so the page never blocks on a synchronous compile. */
function Warmup({ onDone }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let alive = true
    const t = setTimeout(() => {
      const job = gl.compileAsync ? gl.compileAsync(scene, camera) : Promise.resolve()
      job.catch(() => {}).then(() => alive && onDone())
    }, 30)
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [gl, scene, camera, onDone])
  return null
}

export default function SignalField() {
  const mobile = useMedia('(max-width: 767px)')
  const [loop, setLoop] = useState('never')
  const start = useMemo(() => () => setLoop('always'), [])
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 transition-opacity duration-1000" style={{ opacity: loop === 'always' ? 1 : 0 }} aria-hidden="true">
      <Canvas
        frameloop={loop}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Scene mobile={mobile} />
        <Warmup onDone={start} />
      </Canvas>
    </div>
  )
}
