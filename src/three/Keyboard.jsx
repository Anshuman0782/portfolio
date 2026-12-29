import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { skills } from '../data/portfolioData'
import { useRoomEnvironment, damp } from './env'

/* ---------- layout: four rows of skills + a space row, each 10.25u wide ---------- */
const MOD_W = [1.5, 1.75, 2.25, 1.25]
const TAIL = [
  ['⌫', 1.75],
  ['↵', 1.5],
  ['⇧', 1],
  ['⇧', 2],
]
const SPACE_ROW = [
  ['ctrl', 1.5, 'tail'],
  ['⌘', 1.25, 'tail'],
  ['ship it', 4.75, 'space'],
  ['⌥', 1.25, 'tail'],
  ['fn', 1.5, 'tail'],
]
const ROW_W = 10.25
const COLORS = { skill: '#1D1C20', mod: '#FF4D1F', tail: '#2C2A2E', space: '#E7E1D6' }

function buildLayout() {
  const keys = []
  let id = 0
  const push = (row, items) => {
    let x = -ROW_W / 2
    items.forEach((k) => {
      keys.push({ ...k, id: id++, row, x: x + k.w / 2, z: (row - 2) * 1.02 })
      x += k.w
    })
  }
  skills.forEach((cat, r) => {
    push(r, [
      { type: 'mod', w: MOD_W[r], label: cat.key, category: cat.category },
      ...cat.items.map((it, c) => ({ type: 'skill', w: 1, label: it, idx: c + 1, category: cat.category, note: c + r * 2 })),
      { type: 'tail', w: TAIL[r][1], label: TAIL[r][0] },
    ])
  })
  push(4, SPACE_ROW.map(([label, w, type]) => ({ type, w, label, category: type === 'space' ? 'Always' : undefined })))
  return keys
}

/* ---------- keycap legend textures ---------- */
function legend(k, pw, ph) {
  const H = 192
  const W = Math.round(H * (pw / ph))
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const dark = k.type === 'mod' || k.type === 'space'
  g.fillStyle = dark ? '#0A0A0B' : k.type === 'tail' ? '#A8A298' : '#EDE8DF'
  g.textBaseline = 'top'
  if (k.type === 'skill') {
    // wrap into up to 3 lines, shrinking to fit
    let size = 46
    let lines
    const maxW = W * 0.84
    do {
      g.font = `600 ${size}px Geist, system-ui, sans-serif`
      lines = []
      let line = ''
      k.label.split(/\s+/).forEach((w) => {
        const t = line ? `${line} ${w}` : w
        if (g.measureText(t).width > maxW && line) {
          lines.push(line)
          line = w
        } else line = t
      })
      lines.push(line)
      size -= 2
    } while ((lines.length > 3 || lines.some((l) => g.measureText(l).width > maxW)) && size > 18)
    const lh = size * 1.12
    lines.forEach((l, i) => g.fillText(l, W * 0.08, H * 0.1 + i * lh))
    g.fillStyle = 'rgba(237,232,223,0.35)'
    g.font = `500 22px "Geist Mono", monospace`
    g.fillText(String(k.idx).padStart(2, '0'), W * 0.08, H * 0.78)
  } else if (k.type === 'mod') {
    g.font = `700 40px "Geist Mono", monospace`
    g.fillText(k.label, W * 0.08, H * 0.62)
    g.beginPath()
    g.arc(W * 0.86, H * 0.2, 9, 0, Math.PI * 2)
    g.fill()
  } else if (k.type === 'space') {
    g.font = `italic 400 96px "Instrument Serif", Georgia, serif`
    g.textAlign = 'center'
    g.fillText(k.label, W / 2, H * 0.2)
  } else {
    g.font = `500 44px Geist, system-ui, sans-serif`
    g.fillText(k.label, W * 0.1, H * 0.55)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

const geoCache = new Map()
function keyGeo(w) {
  if (!geoCache.has(w)) geoCache.set(w, new RoundedBoxGeometry(w - 0.1, 0.42, 0.9, 4, 0.11))
  return geoCache.get(w)
}

/* ---------- sound: each skill key plays a pentatonic note ---------- */
let audio
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31]
function playNote(i = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    const t = audio.currentTime
    const f = 196 * Math.pow(2, SCALE[i % SCALE.length] / 12)
    const o = audio.createOscillator()
    const o2 = audio.createOscillator()
    const g = audio.createGain()
    o.type = 'triangle'
    o2.type = 'sine'
    o.frequency.value = f
    o2.frequency.value = f * 2
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
    o.connect(g)
    o2.connect(g)
    g.connect(audio.destination)
    o.start(t)
    o2.start(t)
    o.stop(t + 0.62)
    o2.stop(t + 0.62)
  } catch {
    /* audio unavailable */
  }
}

function Key({ k, ghost, onHover, onPress }) {
  const ref = useRef(null)
  const st = useRef({ hover: false, down: false })
  const pw = k.w - 0.28
  const ph = 0.66
  const tex = useMemo(() => legend(k, pw, ph), [k, pw])
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: COLORS[k.type],
        roughness: k.type === 'space' ? 0.55 : 0.42,
        metalness: 0.05,
        clearcoat: 0.7,
        clearcoatRoughness: 0.3,
        emissive: new THREE.Color('#FF4D1F'),
        emissiveIntensity: 0,
      }),
    [k.type],
  )
  useEffect(() => () => { tex.dispose(); mat.dispose() }, [tex, mat])

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05)
    const s = st.current
    const pressed = s.hover || s.down || ghost.current === k.id
    ref.current.position.y = damp(ref.current.position.y, s.down ? -0.2 : pressed ? -0.13 : 0, 22, dt)
    const glow = k.type === 'mod' ? 0 : pressed ? (k.type === 'space' ? 0.15 : 0.55) : 0
    mat.emissiveIntensity = damp(mat.emissiveIntensity, glow, 12, dt)
  })

  return (
    <group position={[k.x, 0, k.z]}>
      <group ref={ref}>
        <mesh
          geometry={keyGeo(k.w)}
          material={mat}
          castShadow
          receiveShadow
          onPointerOver={(e) => {
            e.stopPropagation()
            st.current.hover = true
            onHover(k)
          }}
          onPointerOut={() => {
            st.current.hover = false
            st.current.down = false
            onHover(null)
          }}
          onPointerDown={(e) => {
            e.stopPropagation()
            st.current.down = true
            onPress(k)
          }}
          onPointerUp={() => (st.current.down = false)}
        />
        <mesh position={[0, 0.212, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[pw, ph]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

function Board({ onKey, soundRef, activeRef }) {
  const keys = useMemo(buildLayout, [])
  const ghost = useRef(-1)
  const lastTouch = useRef(0)
  const group = useRef(null)
  const { viewport, gl } = useThree()
  useRoomEnvironment(0.7)

  useEffect(() => {
    gl.domElement.style.cursor = 'none'
    const skillKeys = keys.filter((k) => k.type === 'skill')
    const id = setInterval(() => {
      if (!activeRef.current || performance.now() - lastTouch.current < 3000) return
      const k = skillKeys[Math.floor(Math.random() * skillKeys.length)]
      ghost.current = k.id
      onKey(k, 'ghost')
      setTimeout(() => {
        if (ghost.current === k.id) ghost.current = -1
      }, 200)
    }, 1100)
    return () => clearInterval(id)
  }, [keys, onKey, activeRef, gl])

  const onHover = (k) => {
    lastTouch.current = performance.now()
    ghost.current = -1
    if (k) onKey(k, 'hover')
  }
  const onPress = (k) => {
    lastTouch.current = performance.now()
    if (soundRef.current) playNote(k.note ?? k.id)
    onKey(k, 'press')
  }

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05)
    const g = group.current
    const fit = Math.min(1, viewport.width / 11.8)
    g.scale.setScalar(damp(g.scale.x, fit, 4, dt))
    g.rotation.x = damp(g.rotation.x, state.pointer.y * -0.07, 3, dt)
    g.rotation.y = damp(g.rotation.y, state.pointer.x * 0.12, 3, dt)
    g.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.04
  })

  const plate = useMemo(() => new RoundedBoxGeometry(ROW_W + 0.75, 0.62, 5.95, 6, 0.28), [])

  return (
    <group ref={group}>
      <mesh geometry={plate} position={[0, -0.46, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#0F0F11" metalness={0.75} roughness={0.32} clearcoat={0.5} />
      </mesh>
      {/* front light strip + status led */}
      <mesh position={[0, -0.42, 2.99]}>
        <boxGeometry args={[ROW_W - 0.4, 0.035, 0.02]} />
        <meshBasicMaterial color="#FF4D1F" toneMapped={false} />
      </mesh>
      <mesh position={[ROW_W / 2 - 0.05, -0.13, -2.75]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#FF4D1F" toneMapped={false} />
      </mesh>
      {keys.map((k) => (
        <Key key={k.id} k={k} ghost={ghost} onHover={onHover} onPress={onPress} />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.78, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.45} />
      </mesh>
    </group>
  )
}

export default function Keyboard({ onKey, soundRef, active }) {
  const activeRef = useRef(active)
  activeRef.current = active
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 11.5, 10.5], fov: 30 }}
      onCreated={({ camera }) => camera.lookAt(0, -0.8, 1.9)}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: 'pan-y' }}
    >
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[4, 10, 5]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-6, 3, 3]} intensity={30} color="#A9B8FF" />
      <pointLight position={[6, 2, -2]} intensity={25} color="#FF4D1F" />
      <Board onKey={onKey} soundRef={soundRef} activeRef={activeRef} />
    </Canvas>
  )
}
