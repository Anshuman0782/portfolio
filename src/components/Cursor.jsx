import { useEffect, useRef, useState } from 'react'

const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label'
const lerp = (a, b, t) => a + (b - a) * t

/* Targeting reticle: four corner brackets that trail a centre dot, snap around
   the edges of whatever link or button you hover, and open into a labelled frame
   over media (elements with data-cursor="Label"). */
export default function Cursor() {
  const dot = useRef(null)
  const frame = useRef(null)
  const tag = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState('')
  const [mode, setMode] = useState('idle') // idle | snap | label
  const [down, setDown] = useState(false)
  const [hidden, setHidden] = useState(true)
  const [ripples, setRipples] = useState([])

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setEnabled(fine)
    if (!fine) return
    document.documentElement.classList.add('has-cursor')

    const pos = { x: innerWidth / 2, y: innerHeight / 2 }
    const box = { x: pos.x - 13, y: pos.y - 13, w: 26, h: 26 }
    let target = null // element to snap to
    let labelOn = false
    let raf

    const move = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      setHidden(false)
    }
    const over = (e) => {
      const lab = e.target.closest?.('[data-cursor]')
      const el = e.target.closest?.(INTERACTIVE)
      labelOn = !!lab && (!el || el === lab || el.contains(lab))
      if (labelOn) {
        target = null
        setLabel(lab.getAttribute('data-cursor'))
        setMode('label')
        return
      }
      const r = el?.getBoundingClientRect()
      target = el && r.width < 560 && r.height < 220 ? el : null
      setLabel('')
      setMode(target ? 'snap' : 'idle')
    }
    const leave = () => setHidden(true)
    let rid = 0
    const press = (e) => {
      setDown(true)
      const id = ++rid
      setRipples((r) => [...r.slice(-3), { id, x: e.clientX, y: e.clientY }])
      setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), 800)
    }
    const release = () => setDown(false)

    const loop = () => {
      let tx, ty, tw, th, k
      if (target && target.isConnected) {
        const r = target.getBoundingClientRect()
        const pad = 6
        tx = r.left - pad
        ty = r.top - pad
        tw = r.width + pad * 2
        th = r.height + pad * 2
        k = 0.28
      } else {
        const s = labelOn ? 88 : 26
        tx = pos.x - s / 2
        ty = pos.y - s / 2
        tw = s
        th = s
        k = labelOn ? 0.2 : 0.17
      }
      box.x = lerp(box.x, tx, k)
      box.y = lerp(box.y, ty, k)
      box.w = lerp(box.w, tw, k)
      box.h = lerp(box.h, th, k)
      if (frame.current) {
        frame.current.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`
        frame.current.style.width = `${box.w}px`
        frame.current.style.height = `${box.h}px`
      }
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      if (tag.current) tag.current.style.transform = `translate3d(${box.x + box.w + 8}px, ${box.y}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    loop()

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    document.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  if (!enabled) return null
  const hot = mode !== 'idle'
  const arm = mode === 'label' ? 16 : mode === 'snap' ? 10 : 7
  const color = hot ? '#FF4D1F' : 'rgba(237,232,223,0.85)'
  const corner = { position: 'absolute', width: arm, height: arm, borderColor: color, transition: 'width .35s, height .35s, border-color .3s' }

  return (
    <div className={`pointer-events-none fixed inset-0 z-[95] transition-opacity duration-300 ${hidden ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true">
      {/* brackets */}
      <div ref={frame} className="absolute left-0 top-0">
        <div className={`relative h-full w-full transition-transform duration-200 ${down ? 'scale-[0.82]' : 'scale-100'} ${mode === 'idle' ? 'animate-[spin_9s_linear_infinite]' : ''}`}>
          <span style={{ ...corner, left: 0, top: 0, borderLeftWidth: 1.5, borderTopWidth: 1.5 }} />
          <span style={{ ...corner, right: 0, top: 0, borderRightWidth: 1.5, borderTopWidth: 1.5 }} />
          <span style={{ ...corner, left: 0, bottom: 0, borderLeftWidth: 1.5, borderBottomWidth: 1.5 }} />
          <span style={{ ...corner, right: 0, bottom: 0, borderRightWidth: 1.5, borderBottomWidth: 1.5 }} />
          {mode === 'label' && <span className="absolute inset-[22%] rounded-full bg-signal/15 backdrop-blur-[1px]" />}
        </div>
      </div>

      {/* label tag */}
      <div ref={tag} className="absolute left-0 top-0">
        <span
          className={`block whitespace-nowrap bg-signal px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink transition-all duration-300 ${
            mode === 'label' ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
          }`}
        >
          {label || '·'}
        </span>
      </div>

      {/* click ripples */}
      {ripples.map((r) => (
        <span key={r.id} className="cursor-ripple" style={{ left: r.x, top: r.y }} />
      ))}

      {/* centre dot */}
      <div ref={dot} className="absolute left-0 top-0">
        <span
          className={`block -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ${
            mode === 'snap' ? 'h-1 w-1 bg-signal' : mode === 'label' ? 'h-1.5 w-1.5 bg-signal' : 'h-[5px] w-[5px] bg-bone'
          }`}
        />
      </div>
    </div>
  )
}
