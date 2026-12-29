import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { personalInfo, sections, socialLinks } from '../data/portfolioData'
import { useClock } from '../lib/store'
import { scrollToId } from '../lib/lenis'
import { useGoTo } from './Nav'
import Magnetic from './Magnetic'

/* One letter of the wordmark: rises and lights up as the pointer passes over it */
function Letter({ ch, mx, box }) {
  const ref = useRef(null)
  const dist = useTransform(mx, (x) => {
    const el = ref.current
    if (x < -9000 || !el || !box.current) return 9999
    const r = el.getBoundingClientRect()
    const b = box.current.getBoundingClientRect()
    return Math.abs(x - (r.left - b.left + r.width / 2))
  })
  const lift = useSpring(useTransform(dist, [0, 260], [-0.16, 0], { clamp: true }), { stiffness: 220, damping: 20 })
  const y = useTransform(lift, (v) => `${v * 100}%`)
  const glow = useTransform(dist, [0, 260], [1, 0], { clamp: true })
  const color = useTransform(glow, [0, 1], ['rgba(237,232,223,0.14)', 'rgba(255,77,31,1)'])
  return (
    <motion.span ref={ref} style={{ y, color }} className="inline-block will-change-transform">
      {ch}
    </motion.span>
  )
}

export default function Footer() {
  const time = useClock(personalInfo.timezone)
  const goTo = useGoTo()
  const box = useRef(null)
  const mx = useMotionValue(-99999)

  return (
    <footer className="relative overflow-hidden border-t border-line">
      <div className="px-site grid grid-cols-2 gap-x-6 gap-y-10 py-16 text-sm md:grid-cols-12">
        <div className="col-span-2 md:col-span-4">
          <p className="t-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-[1.05]">
            Have an idea? <span className="text-signal">Let's ship it.</span>
          </p>
          <a href={`mailto:${personalInfo.email}`} className="link-u mt-5 inline-block break-all text-bone-dim hover:text-bone">
            {personalInfo.email}
          </a>
        </div>

        <nav className="md:col-span-2 md:col-start-6" aria-label="Footer">
          <p className="label mb-4">Explore</p>
          <ul className="space-y-2.5">
            {sections.map((s) => (
              <li key={s.id}>
                <button onClick={() => goTo(s.id)} className="link-u text-bone">{s.label}</button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-2">
          <p className="label mb-4">Connect</p>
          <ul className="space-y-2.5">
            {socialLinks.map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noreferrer" className="link-u text-bone">{s.label} ↗</a>
              </li>
            ))}
            <li>
              <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer" className="link-u text-bone">Résumé ↗</a>
            </li>
          </ul>
        </div>

        <div className="col-span-2 flex items-start justify-between gap-6 md:col-span-3 md:flex-col md:items-end">
          <div className="md:text-right">
            <p className="label mb-4">Kolkata, India</p>
            <p className="font-mono text-bone">{time} <span className="text-mute">IST</span></p>
          </div>
          <Magnetic strength={0.35}>
            <button
              onClick={() => scrollToId('top')}
              className="group flex h-20 w-20 items-center justify-center rounded-full border border-line text-bone transition-colors duration-500 hover:border-signal hover:bg-signal hover:text-ink"
              aria-label="Back to top"
            >
              <span className="relative block h-5 w-4 overflow-hidden text-lg leading-5">
                <span className="absolute inset-0 transition-transform duration-500 ease-expo group-hover:-translate-y-full">↑</span>
                <span className="absolute inset-0 translate-y-full transition-transform duration-500 ease-expo group-hover:translate-y-0">↑</span>
              </span>
            </button>
          </Magnetic>
        </div>
      </div>

      {/* interactive wordmark */}
      <div
        ref={box}
        onPointerMove={(e) => mx.set(e.clientX - box.current.getBoundingClientRect().left)}
        onPointerLeave={() => mx.set(-99999)}
        className="px-site relative select-none overflow-hidden pt-[2vw]"
        aria-hidden="true"
      >
        <div className="t-wide flex justify-between whitespace-nowrap text-[clamp(2.6rem,12.4vw,15rem)] uppercase leading-[0.78]">
          {personalInfo.firstName.split('').map((ch, i) => (
            <Letter key={i} ch={ch} mx={mx} box={box} />
          ))}
        </div>
      </div>

      <div className="px-site flex flex-col justify-between gap-2 border-t border-line py-5 text-xs text-mute sm:flex-row">
        <span>© {new Date().getFullYear()} {personalInfo.name}</span>
        <span>Designed & built in Kolkata</span>
      </div>
    </footer>
  )
}
