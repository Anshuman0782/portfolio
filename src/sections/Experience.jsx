import { motion } from 'framer-motion'
import { experience } from '../data/portfolioData'
import { EASE, FadeIn, Reveal, SectionLabel } from '../components/Reveal'

export default function Experience() {
  return (
    <section id="experience" data-shape="3" className="px-site relative py-28 md:py-44">
      <SectionLabel n="03" label="Experience" right="Timeline" />
      <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <Reveal text="Where I've *contributed*" className="t-wide max-w-[9ch] text-[clamp(2.6rem,5.4vw,5.6rem)]" />
            <FadeIn className="mt-8 max-w-[36ch] text-bone-dim">
              Full-time work, internships, industry programs and hackathons: places where I shipped under real constraints alongside real teams.
            </FadeIn>
          </div>
        </div>

        <ol className="md:col-span-7">
          {experience.map((e, i) => (
            <motion.li
              key={e.company}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -12% 0px' }}
              transition={{ duration: 1, ease: EASE, delay: 0.05 }}
              className="group relative border-t border-line py-10 last:border-b"
            >
              <span className="absolute left-0 top-[-1px] h-px w-full origin-left scale-x-0 bg-signal transition-transform duration-[1.1s] ease-expo group-hover:scale-x-100" />
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 flex items-center justify-between sm:col-span-3 sm:block">
                  <span className="font-mono text-xs text-mute">{e.period}</span>
                  <span className="t-wide block text-5xl text-bone/10 transition-colors duration-700 group-hover:text-signal sm:mt-4">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="col-span-12 sm:col-span-9">
                  <h3 className="text-2xl font-medium tracking-tight md:text-3xl">{e.company}</h3>
                  <p className="t-serif mt-1 text-xl text-signal md:text-2xl">{e.role}</p>
                  <p className="mt-5 max-w-[56ch] leading-relaxed text-bone-dim">{e.description}</p>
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
    </section>
  )
}
