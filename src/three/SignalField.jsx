import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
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
uniform float uTime, uProgress, uSize, uPR, uWave, uNoise;
uniform vec3 uMouse, uColA, uColB, uColC;
varying float vAlpha;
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
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vec2 d = world.xy - uMouse.xy;
  float f = smoothstep(1.7, 0.0, length(d));
  world.xy += normalize(d + 0.0001) * f * 0.6;
  world.z += f * 0.5;
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  float size = uSize * (0.5 + aRand * 0.95) * (1.0 + f * 1.4);
  gl_PointSize = size * uPR * (6.0 / -mv.z);
  vColor = aRand > 0.9 ? uColB : (aRand < 0.045 ? uColC : uColA);
  vColor = mix(vColor, uColB, f * 0.85);
  vAlpha = (0.3 + 0.7 * fract(aRand * 7.31)) * (0.75 + 0.25 * n);
}
`

const fragment = /* glsl */ `
uniform float uAlpha;
varying float vAlpha;
varying vec3 vColor;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a * vAlpha * uAlpha);
  #include <colorspace_fragment>
}
`

function layoutFor(index, mobile) {
  const L = LAYOUT[index] || LAYOUT[0]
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

    const L = layoutFor(target, mobile)
    const o = outer.current
    o.position.x = damp(o.position.x, L.p[0], 2.2, dt)
    o.position.y = damp(o.position.y, L.p[1], 2.2, dt)
    o.position.z = damp(o.position.z, L.p[2], 2.2, dt)
    o.rotation.x = damp(o.rotation.x, L.r[0] + field.pointer.y * 0.12, 2, dt)
    o.rotation.z = damp(o.rotation.z, L.r[2], 2, dt)
    o.rotation.y = damp(o.rotation.y, L.r[1] + field.pointer.x * 0.18, 2, dt)
    o.scale.setScalar(damp(o.scale.x, L.s, 2.2, dt))
    inner.current.rotation.y += dt * 0.07 * slow * (L.w ? 0 : 1)

    const vel = Math.min(Math.abs(field.scrollVel) / 40, 1)
    u.uTime.value += dt * slow * (1 + vel * 2)
    u.uProgress.value = s.progress
    u.uAlpha.value = damp(u.uAlpha.value, L.a, 1.6, dt)
    u.uWave.value = damp(u.uWave.value, L.w, 2, dt)
    u.uNoise.value = damp(u.uNoise.value, 1 + vel * 2.5, 3, dt)

    s.mouse.set((field.pointer.x * viewport.width) / 2, (field.pointer.y * viewport.height) / 2)
    u.uMouse.value.x = damp(u.uMouse.value.x, s.mouse.x, 6, dt)
    u.uMouse.value.y = damp(u.uMouse.value.y, s.mouse.y, 6, dt)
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

// Liquid iridescent core that only lives in the hero
function Core() {
  const mesh = useRef()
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
  const slow = reducedMotion() ? 0.25 : 1

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05)
    const L = LAYOUT[field.target] || LAYOUT[0]
    const m = mesh.current
    const s = damp(m.scale.x, L.core ? 1 : 0.0001, 3, dt)
    m.scale.setScalar(s)
    m.visible = s > 0.002
    m.rotation.y += dt * 0.15 * slow
    m.rotation.x = damp(m.rotation.x, field.pointer.y * 0.4, 2, dt)
    uniforms.uTime.value += dt * slow
    // swell when the pointer is near the right side of the hero, where the core sits
    const near = Math.max(0, 1 - Math.hypot(field.pointer.x - 0.35, field.pointer.y) * 1.6)
    uniforms.uAmp.value = damp(uniforms.uAmp.value, 1 + near * 0.9, 3, dt)
  })

  return <mesh ref={mesh} geometry={geometry} material={material} />
}

function Scene({ mobile }) {
  useRoomEnvironment(0.55)
  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[3.5, 2.5, 3]} intensity={40} color="#FF4D1F" />
      <pointLight position={[-3, -2, 2.5]} intensity={22} color="#A9B8FF" />
      <Particles count={mobile ? 4200 : 9000} mobile={mobile} />
    </>
  )
}

export default function SignalField() {
  const mobile = useMedia('(max-width: 767px)')
  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Scene mobile={mobile} />
      </Canvas>
    </div>
  )
}
