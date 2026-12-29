import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { achievements, experience } from '../data/portfolioData'
import { EASE, FadeIn, Reveal, SectionLabel } from '../components/Reveal'

export default function Experience() {
  const list = useRef(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 70%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  const dotTop = useTransform(fill, (v) => `${v * 100}%`)
  return (
    <section id="experience" data-shape="3" className="px-site relative py-28 md:py-44">
      <SectionLabel n="03" label="Experience" />
      <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <Reveal text="Where I've *contributed*" className="t-wide max-w-[9ch] text-[clamp(2.6rem,5.4vw,5.6rem)]" />
            <FadeIn className="mt-8 max-w-[34ch] text-bone-dim">
              Shipping AI and full-stack products for real clients, from automation pipelines to government platforms.
            </FadeIn>
          </div>
        </div>

        <div className="md:col-span-7">
          <div ref={list} className="relative md:pl-12">
          <div className="absolute bottom-0 left-0 top-0 hidden w-px bg-line md:block" aria-hidden="true">
            <motion.div style={{ scaleY: fill }} className="absolute inset-0 origin-top bg-gradient-to-b from-signal/0 via-signal to-signal" />
            <motion.span style={{ top: dotTop }} className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_0_6px_rgba(255,77,31,.15),0_0_24px_rgba(255,77,31,.9)]" />
          </div>
          <ol>
            {experience.map((e, i) => (
              <motion.li
                key={e.company}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -12% 0px' }}
                transition={{ duration: 1, ease: EASE }}
                className="group relative border-t border-line py-10 last:border-b"
              >
                <span className="absolute left-0 top-[-1px] h-px w-full origin-left scale-x-0 bg-signal transition-transform duration-[1.1s] ease-expo group-hover:scale-x-100" />
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12 flex items-center justify-between sm:col-span-3 sm:block">
                    <span className="text-sm text-mute">{e.period}</span>
                    <span className="t-wide block text-5xl text-bone/10 transition-colors duration-700 group-hover:text-signal sm:mt-4">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="col-span-12 sm:col-span-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <h3 className="text-2xl font-medium tracking-tight md:text-3xl">{e.company}</h3>
                    </div>
                    <p className="t-serif mt-1 text-xl text-signal md:text-2xl">{e.role}</p>
                    <ul className="mt-5 space-y-3">
                      {e.points.map((pt) => (
                        <li key={pt} className="flex gap-3 leading-relaxed text-bone-dim">
                          <span className="mt-[0.7em] h-px w-3 shrink-0 bg-signal" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {e.tags.map((t) => (
                        <span key={t} className="chip">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
          </div>

          <FadeIn className="mt-20">
            <p className="label mb-6">Achievements</p>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {achievements.map((a) => (
                <div key={a.title} className="group relative bg-ink p-6 transition-colors duration-500 hover:bg-ink-3">
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="text-lg font-medium">{a.title}</h4>
                    {a.year && <span className="font-mono text-[11px] text-mute">{a.year}</span>}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-bone-dim">{a.detail}</p>
                  <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-signal transition-all duration-700 ease-expo group-hover:w-full" />
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
