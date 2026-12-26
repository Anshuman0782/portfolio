import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { preview } from '../lib/store'
import { damp } from './env'
import { coverCanvas } from '../components/Cover'

const vertex = /* glsl */ `
uniform vec2 uVel;
uniform float uReveal;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec3 p = position;
  float bx = sin(uv.y * 3.14159);
  float by = sin(uv.x * 3.14159);
  p.x -= bx * uVel.x * 0.9;
  p.y -= by * uVel.y * 0.9;
  p.z += (bx + by) * length(uVel) * 0.5;
  p *= mix(0.85, 1.0, uReveal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`
const fragment = /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uVel;
uniform float uReveal, uImgAspect, uPlaneAspect;
varying vec2 vUv;
void main(){
  // object-fit: cover
  vec2 uv = vUv;
  float r = uPlaneAspect / uImgAspect;
  if (r < 1.0) uv.x = (uv.x - 0.5) * r + 0.5; else uv.y = (uv.y - 0.5) / r + 0.5;
  vec2 shift = uVel * 0.06;
  float cr = texture2D(uTex, uv + shift).r;
  float cg = texture2D(uTex, uv).g;
  float cb = texture2D(uTex, uv - shift).b;
  // wipe in from the bottom with a soft edge
  float edge = smoothstep(uReveal * 1.2 - 0.2, uReveal * 1.2, 1.0 - vUv.y);
  float a = (1.0 - edge) * smoothstep(0.0, 0.15, uReveal);
  gl_FragColor = vec4(vec3(cr, cg, cb), a);
  #include <colorspace_fragment>
}
`

function Plane({ items }) {
  const mesh = useRef()
  const { size, gl } = useThree()
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader()
    return items.map((p) => {
      let tex
      if (p.images?.[0]) {
        tex = loader.load(p.images[0].src)
      } else {
        tex = new THREE.CanvasTexture(coverCanvas(p, 800, 500))
      }
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
      tex.minFilter = THREE.LinearFilter
      return tex
    })
  }, [items, gl])

  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])

  const uniforms = useMemo(
    () => ({
      uTex: { value: textures[0] },
      uVel: { value: new THREE.Vector2() },
      uReveal: { value: 0 },
      uImgAspect: { value: 1.6 },
      uPlaneAspect: { value: 1.45 },
    }),
    [textures],
  )

  const st = useRef({ x: 0, y: 0, tx: 0, ty: 0, idx: -1, first: true })

  useEffect(() => {
    const move = (e) => {
      st.current.tx = e.clientX - size.width / 2
      st.current.ty = -(e.clientY - size.height / 2)
      if (st.current.first) {
        st.current.x = st.current.tx
        st.current.y = st.current.ty
        st.current.first = false
      }
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [size])

  const W = Math.min(460, size.width * 0.32)
  const H = W / 1.45

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05)
    const s = st.current
    const u = uniforms
    if (preview.index !== s.idx && preview.index >= 0) {
      s.idx = preview.index
      const tex = textures[s.idx]
      u.uTex.value = tex
      const img = tex.image
      if (img && img.width) u.uImgAspect.value = img.width / img.height
      u.uReveal.value = Math.min(u.uReveal.value, 0.55)
    }
    const px = s.x
    const py = s.y
    s.x = damp(s.x, s.tx + W * 0.62, 7, dt)
    s.y = damp(s.y, s.ty, 7, dt)
    const vx = (s.x - px) / Math.max(dt, 0.001) / 4000
    const vy = (s.y - py) / Math.max(dt, 0.001) / 4000
    u.uVel.value.x = damp(u.uVel.value.x, THREE.MathUtils.clamp(vx, -0.35, 0.35), 8, dt)
    u.uVel.value.y = damp(u.uVel.value.y, THREE.MathUtils.clamp(vy, -0.35, 0.35), 8, dt)
    u.uReveal.value = damp(u.uReveal.value, preview.active ? 1 : 0, preview.active ? 5 : 8, dt)
    u.uPlaneAspect.value = W / H
    const m = mesh.current
    m.position.set(s.x, s.y, 0)
    m.scale.set(W, H, 1)
    m.rotation.z = damp(m.rotation.z, -u.uVel.value.x * 0.25, 6, dt)
    m.visible = u.uReveal.value > 0.005
  })

  return (
    <mesh ref={mesh}>
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

export default function HoverPreview({ items }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-40" aria-hidden="true">
      <Canvas orthographic camera={{ zoom: 1, position: [0, 0, 500], near: 0.1, far: 2000 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
        <Plane items={items} />
      </Canvas>
    </div>
  )
}
