import { personalInfo, socialLinks } from '../data/portfolioData'
import { useClock } from '../lib/store'
import { scrollToId } from '../lib/lenis'
import Marquee from './Marquee'

export default function Footer() {
  const time = useClock(personalInfo.timezone)
  return (
    <footer className="relative overflow-hidden border-t border-line pt-10">
      <div className="px-site grid grid-cols-2 gap-8 pb-10 text-sm md:grid-cols-4">
        <div>
          <p className="label mb-3">Local time</p>
          <p className="text-bone">{time} IST, {personalInfo.city}</p>
        </div>
        <div>
          <p className="label mb-3">Elsewhere</p>
          <ul className="space-y-1">
            {socialLinks.map((s) => (
              <li key={s.label}><a href={s.url} target="_blank" rel="noreferrer" className="link-u text-bone">{s.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label mb-3">Say hi</p>
          <a href={`mailto:${personalInfo.email}`} className="link-u break-all text-bone">{personalInfo.email}</a>
        </div>
        <div className="md:text-right">
          <p className="label mb-3">Back to</p>
          <button onClick={() => scrollToId('top')} className="link-u text-bone">Top ↑</button>
        </div>
      </div>
      <Marquee speed={2} className="select-none border-t border-line py-4">
        {[0, 1].map((k) => (
          <span key={k} className="t-wide text-outline flex items-center gap-[3vw] pr-[3vw] text-[16vw] leading-[0.95]">
            Anshuman Sarkar <span className="t-serif text-signal" style={{ WebkitTextStroke: 0 }}>✺</span>
          </span>
        ))}
      </Marquee>
      <div className="px-site flex flex-col justify-between gap-2 border-t border-line py-5 text-xs text-mute sm:flex-row">
        <span>© {new Date().getFullYear()} {personalInfo.name}. All rights reserved.</span>
        <span>Designed & engineered in Kolkata. React · Three.js · Framer Motion</span>
      </div>
    </footer>
  )
}
