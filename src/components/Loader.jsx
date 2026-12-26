import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { EASE } from './Reveal'

const WORDS = ['Design', 'Code', 'Models', 'Signals', 'Ship']

// Count-up intro that waits for fonts, then lifts away like a curtain.
export default function Loader({ onReady, onDone }) {
  const [n, setN] = useState(0)
  const [word, setWord] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    let raf
    let start
    let fontsReady = false
    document.fonts?.ready.then(() => (fontsReady = true))
    setTimeout(() => (fontsReady = true), 2500)
    const DURATION = 1700
    const tick = (t) => {
      start ??= t
      const p = Math.min(1, (t - start) / DURATION)
      const eased = 1 - Math.pow(1 - p, 3)
      const val = Math.round(eased * (fontsReady ? 100 : 92))
      setN(val)
      setWord(Math.min(WORDS.length - 1, Math.floor(eased * WORDS.length)))
      if (p < 1 || !fontsReady) raf = requestAnimationFrame(tick)
      else {
        setN(100)
        setTimeout(() => {
          setLeaving(true)
          onReady?.()
        }, 250)
        setTimeout(() => onDone?.(), 1450)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [onReady, onDone])

  return (
    <motion.div
      className="px-site fixed inset-0 z-[90] flex flex-col justify-between bg-ink py-8"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      animate={leaving ? { clipPath: 'inset(0 0 100% 0)' } : {}}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <span className="label">Anshuman Sarkar — Portfolio</span>
        <span className="label">©{new Date().getFullYear()}</span>
      </div>
      <div className="flex items-end justify-between gap-6">
        <div className="h-[1.1em] overflow-hidden text-[clamp(2rem,6vw,5rem)] leading-none">
          <motion.div key={word} initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="t-serif text-signal">
            {WORDS[word]}.
          </motion.div>
        </div>
        <div className="t-wide text-[clamp(5rem,22vw,20rem)] tabular-nums leading-[0.8]">
          {String(n).padStart(3, '0')}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-line">
        <div className="h-full bg-signal transition-[width] duration-100" style={{ width: `${n}%` }} />
      </div>
    </motion.div>
  )
}
