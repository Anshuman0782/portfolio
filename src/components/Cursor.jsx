import { useEffect, useRef, useState } from 'react'

// Dot + lagging ring. Elements can set data-cursor="View" to show a label bubble.
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const [label, setLabel] = useState('')
  const [hover, setHover] = useState(false)
  const [hidden, setHidden] = useState(true)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    setEnabled(fine)
    if (!fine) return
    document.documentElement.classList.add('has-cursor')
    const pos = { x: innerWidth / 2, y: innerHeight / 2 }
    const lag = { ...pos }
    let raf

    const move = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      setHidden(false)
    }
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor]')
      setLabel(t ? t.getAttribute('data-cursor') : '')
      setHover(!!e.target.closest?.('a, button, [role="button"], input, textarea, label'))
    }
    const leave = () => setHidden(true)
    const loop = () => {
      lag.x += (pos.x - lag.x) * 0.16
      lag.y += (pos.y - lag.y) * 0.16
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      if (ring.current) ring.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    loop()
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  if (!enabled) return null
  const big = !!label

  return (
    <div className={`pointer-events-none fixed inset-0 z-[80] transition-opacity duration-300 ${hidden ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true">
      <div ref={dot} className="absolute left-0 top-0">
        <div className={`-translate-x-1/2 -translate-y-1/2 rounded-full bg-signal transition-[width,height,opacity] duration-300 ${big || hover ? 'h-0 w-0 opacity-0' : 'h-1.5 w-1.5'}`} />
      </div>
      <div ref={ring} className="absolute left-0 top-0">
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-[11px] uppercase tracking-[0.12em] transition-all duration-500 ease-expo ${
            big
              ? 'h-24 w-24 bg-signal text-ink'
              : hover
                ? 'h-14 w-14 border border-bone/70 bg-bone/5 backdrop-blur-[2px]'
                : 'h-9 w-9 border border-bone/30'
          }`}
        >
          <span className={`transition-opacity duration-300 ${big ? 'opacity-100' : 'opacity-0'}`}>{label}</span>
        </div>
      </div>
    </div>
  )
}
