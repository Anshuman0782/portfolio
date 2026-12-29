import { useEffect, useState } from 'react'
import { personalInfo } from '../data/portfolioData'

const SHUTTERS = 5

/* Intro screen. Every animation here is a CSS transform/opacity animation, so it
   runs on the compositor and stays smooth while the 3D scene compiles on the main
   thread. JS only decides when to leave (fonts ready + a minimum time). */
export default function Loader({ onReady, onDone }) {
  const [leaving, setLeaving] = useState(false)
  const name = personalInfo.name.toUpperCase()

  useEffect(() => {
    let done = false
    const start = performance.now()
    const MIN = 2300
    const leave = () => {
      if (done) return
      done = true
      const wait = Math.max(0, MIN - (performance.now() - start))
      setTimeout(() => {
        setLeaving(true)
        onReady?.()
        setTimeout(() => onDone?.(), 1300)
      }, wait)
    }
    document.fonts?.ready.then(leave)
    const cap = setTimeout(leave, 3200)
    return () => clearTimeout(cap)
  }, [onReady, onDone])

  return (
    <div className={`loader fixed inset-0 z-[90] ${leaving ? 'is-leaving' : ''}`} aria-hidden="true">
      <div className="absolute inset-0 flex">
        {Array.from({ length: SHUTTERS }, (_, i) => (
          <div key={i} className="loader-shutter" style={{ '--o': Math.abs(i - (SHUTTERS - 1) / 2) }} />
        ))}
      </div>

      <div className="loader-content absolute inset-0 flex flex-col items-center justify-center">
        <div className="loader-glow" />

        <div className="relative h-36 w-36 md:h-44 md:w-44">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(237,232,223,0.12)" strokeWidth="0.6" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(237,232,223,0.06)" strokeWidth="0.6" strokeDasharray="1 3" />
          </svg>
          <div className="loader-orbit absolute inset-0">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <path d="M50 4 A46 46 0 0 1 96 50" fill="none" stroke="#FF4D1F" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="96" cy="50" r="2.2" fill="#FF4D1F" />
            </svg>
          </div>
          <div className="loader-orbit-rev absolute inset-[14%]">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <circle cx="50" cy="3" r="2.4" fill="#A9B8FF" />
            </svg>
          </div>
          <div className="loader-mark absolute inset-0 flex items-center justify-center text-[2.6rem] text-bone md:text-5xl">
            <span className="t-serif">a</span>
            <span className="t-wide -ml-0.5 text-[0.82em]">S</span>
          </div>
        </div>

        <h2 className="t-wide mt-10 flex text-[clamp(1.25rem,3.4vw,2.6rem)] leading-none">
          {[...name].map((c, i) => (
            <span key={i} className="loader-char" style={{ '--d': i }}>
              <span>{c === ' ' ? '\u00A0' : c}</span>
            </span>
          ))}
        </h2>

        <div className="loader-bar mt-8">
          <span />
        </div>
      </div>
    </div>
  )
}
