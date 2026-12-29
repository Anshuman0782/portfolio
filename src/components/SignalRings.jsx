import { useEffect, useRef } from 'react'
import { field, reducedMotion } from '../lib/store'

/* Contour rings radiating from the hero core, like a broadcast field.
   They breathe with layered sine noise, bend around the cursor, carry a
   travelling orange pulse, and flare when the page is clicked. 2D canvas,
   drawn only while the hero is on screen. */

const BONE = [237, 232, 223]
const SIGNAL = [255, 77, 31]
const RINGS = 20
const SEG = 150

export default function SignalRings({ className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = reducedMotion()
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let visible = true
    let mx = -9999
    let my = -9999
    let sx = -9999
    let sy = -9999
    const t0 = performance.now()

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now) => {
      const t = (now - t0) / 1000
      const mobile = w < 768
      // centre on the 3D core (matches HERO_SPOT in SignalField)
      const cx = mobile ? w * 0.5 : w * 0.79
      const cy = mobile ? h * 0.26 : h * 0.5
      const unit = h / 6.63 // world units to px at the core's depth
      const r0 = unit * (mobile ? 1.5 : 2.35)
      const gap = unit * (mobile ? 0.3 : 0.36)
      const squash = 0.7
      const tilt = -0.14
      const ct = Math.cos(tilt)
      const st = Math.sin(tilt)

      // smooth the cursor so the bend glides
      sx += (mx - sx) * 0.12
      sy += (my - sy) * 0.12

      // a click sends an extra pulse out from the core
      const shockAge = field.shocks[0] ? (now - field.shocks[0].t) / 1000 : 99
      const pulse = (t * 0.16) % 1.3
      const fade = 1 - Math.min(1, field.hero * 1.6)

      ctx.clearRect(0, 0, w, h)
      if (fade <= 0) return

      for (let i = 0; i < RINGS; i++) {
        const k = i / (RINGS - 1)
        const base = r0 + gap * i * (1 + i * 0.035)
        const amp = 4 + i * 1.6
        const near = Math.exp(-((k - pulse) ** 2) / 0.004)
        const shock = shockAge < 2.4 ? Math.exp(-((k - shockAge / 1.6) ** 2) / 0.006) * (1 - shockAge / 2.4) : 0
        const glow = Math.min(1, near * 0.9 + shock)
        const alpha = (0.05 + (1 - k) * 0.07 + glow * 0.4) * fade

        ctx.beginPath()
        let first = true
        for (let s = 0; s <= SEG; s++) {
          const a = (s / SEG) * Math.PI * 2
          let r =
            base +
            Math.sin(a * 3 + t * 0.35 + i * 0.55) * amp +
            Math.sin(a * 5 - t * 0.27 + i * 1.3) * amp * 0.45 +
            Math.sin(a * 2 + t * 0.18 - i * 0.4) * amp * 0.6
          // ellipse in plane, then tilt
          let x = Math.cos(a) * r
          let y = Math.sin(a) * r * squash
          let px = cx + x * ct - y * st
          let py = cy + x * st + y * ct
          // bend away from the cursor
          const dx = px - sx
          const dy = py - sy
          const d2 = dx * dx + dy * dy
          const f = Math.exp(-d2 / (2 * 110 * 110)) * 34
          if (f > 0.2) {
            const d = Math.sqrt(d2) || 1
            px += (dx / d) * f
            py += (dy / d) * f
          }
          if (first) {
            ctx.moveTo(px, py)
            first = false
          } else ctx.lineTo(px, py)
        }
        const c = glow > 0.05 ? SIGNAL.map((v, j) => Math.round(BONE[j] + (v - BONE[j]) * glow)) : BONE
        ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${alpha})`
        ctx.lineWidth = glow > 0.3 ? 1.2 : 1
        ctx.stroke()

        // signal dots riding every third ring
        if (i % 3 === 1) {
          const dir = i % 2 ? 1 : -1
          for (let n = 0; n < 2; n++) {
            const a = t * (0.22 - k * 0.1) * dir + n * Math.PI + i
            const r = base + Math.sin(a * 3 + t * 0.35 + i * 0.55) * amp + Math.sin(a * 5 - t * 0.27 + i * 1.3) * amp * 0.45 + Math.sin(a * 2 + t * 0.18 - i * 0.4) * amp * 0.6
            const x = Math.cos(a) * r
            const y = Math.sin(a) * r * squash
            const px = cx + x * ct - y * st
            const py = cy + x * st + y * ct
            ctx.beginPath()
            ctx.arc(px, py, n ? 1.3 : 2, 0, Math.PI * 2)
            ctx.fillStyle = n ? `rgba(237,232,223,${0.55 * fade})` : `rgba(255,77,31,${0.85 * fade})`
            ctx.fill()
          }
        }
      }
    }

    const loop = (now) => {
      if (visible) draw(now)
      raf = requestAnimationFrame(loop)
    }

    const move = (e) => {
      const r = canvas.getBoundingClientRect()
      mx = e.clientX - r.left
      my = e.clientY - r.top
      if (sx < -9000) {
        sx = mx
        sy = my
      }
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)

    if (still) {
      draw(t0 + 4000)
    } else {
      window.addEventListener('pointermove', move, { passive: true })
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />
}
