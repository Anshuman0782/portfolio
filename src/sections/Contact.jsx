import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { personalInfo, socialLinks } from '../data/portfolioData'
import { EASE, FadeIn, Reveal, SectionLabel } from '../components/Reveal'
import Magnetic from '../components/Magnetic'

function Field({ label, as = 'input', value, onChange, error, ...rest }) {
  const Tag = as
  const filled = value.length > 0
  return (
    <label className="group relative block border-b border-line pb-2 pt-7 transition-colors focus-within:border-bone">
      <span className={`pointer-events-none absolute left-0 transition-all duration-500 ease-expo ${filled ? 'top-0 text-[11px] uppercase tracking-[0.14em] text-mute' : 'top-7 text-lg text-bone-dim group-focus-within:top-0 group-focus-within:text-[11px] group-focus-within:uppercase group-focus-within:tracking-[0.14em] group-focus-within:text-mute'}`}>
        {label}
      </span>
      <Tag
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-none bg-transparent text-lg text-bone outline-none"
        {...rest}
      />
      {error && <span className="absolute -bottom-5 right-0 font-mono text-[10px] uppercase tracking-[0.1em] text-signal">{error}</span>}
    </label>
  )
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '', company: '' })
  const [errors, setErrors] = useState({})
  const [copied, setCopied] = useState(false)

  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: null }))
  }

  const [status, setStatus] = useState('idle') // idle | sending | sent | error

  const mailto = () => {
    const subject = encodeURIComponent(`Project enquiry from ${form.name}`)
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`)
    return `mailto:${personalInfo.email}?subject=${subject}&body=${body}`
  }

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    const err = {}
    if (!form.name.trim()) err.name = 'Required'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) err.email = 'Valid email please'
    if (form.message.trim().length < 10) err.message = 'A few more words'
    setErrors(err)
    if (Object.keys(err).length) return
    setStatus('sending')
    try {
      const res = await fetch(personalInfo.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          _subject: `Portfolio enquiry from ${form.name.trim()}`,
          _replyto: form.email.trim(),
          _template: 'table',
          _captcha: 'false',
          _honey: form.company,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.success === false || data.success === 'false') throw new Error(data.message || 'Failed')
      setStatus('sent')
      setForm({ name: '', email: '', message: '', company: '' })
    } catch {
      setStatus('error')
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <section id="contact" data-shape="5" className="px-site relative pb-20 pt-28 md:pt-44">
      <SectionLabel n="05" label="Contact" />

      <div className="relative">
        <h2 className="t-wide text-[clamp(3rem,11.5vw,13rem)]" aria-label="Let's build something that ships.">
          <Reveal as="span" text="Let's build" className="block" />
          <Reveal as="span" text="*something*" className="block pl-[8vw] !font-normal" italicClass="t-serif text-signal tracking-[-0.03em]" delay={0.1} />
          <Reveal as="span" text="that ships." className="block" delay={0.2} />
        </h2>
        <div className="mt-10 md:absolute md:right-[4vw] md:top-[38%] md:mt-0">
          <Magnetic strength={0.4}>
            <a
              href={`mailto:${personalInfo.email}?subject=${encodeURIComponent('Hello Anshuman')}`}
              className="group relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full bg-signal text-ink md:h-48 md:w-48"
              data-cursor="Write"
            >
              <span className="absolute inset-0 translate-y-full rounded-full bg-bone transition-transform duration-700 ease-expo group-hover:translate-y-0" />
              <span className="relative text-center text-sm font-medium md:text-base">
                Start a<br />project →
              </span>
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="mt-24 grid grid-cols-1 gap-16 md:mt-32 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <FadeIn>
            <p className="label mb-4">Email</p>
            <div className="flex flex-wrap items-center gap-4">
              <a href={`mailto:${personalInfo.email}`} className="link-u break-all text-[clamp(1.25rem,2.2vw,2rem)] tracking-tight">
                {personalInfo.email}
              </a>
              <button onClick={copy} className="relative h-9 overflow-hidden rounded-full border border-line px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-bone-dim hover:border-bone hover:text-bone">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={copied ? 'y' : 'n'} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="block">
                    {copied ? 'Copied ✓' : 'Copy'}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </FadeIn>

          <FadeIn className="mt-14">
            <p className="label mb-2">Elsewhere</p>
            <ul>
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="group flex items-center justify-between border-b border-line py-5">
                    <span className="roll text-2xl">
                      <span>{s.label}</span>
                      <span aria-hidden="true" className="text-signal">{s.label}</span>
                    </span>
                    <span className="flex items-center gap-4 text-sm text-mute">
                      {s.handle}
                      <span className="transition-transform duration-500 ease-expo group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer" className="group flex items-center justify-between border-b border-line py-5">
                  <span className="roll text-2xl">
                    <span>Résumé</span>
                    <span aria-hidden="true" className="text-signal">Résumé</span>
                  </span>
                  <span className="flex items-center gap-4 text-sm text-mute">PDF <span className="transition-transform duration-500 ease-expo group-hover:translate-y-1">↓</span></span>
                </a>
              </li>
            </ul>
          </FadeIn>
        </div>

        <FadeIn className="md:col-span-6 md:col-start-7">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 p-6 md:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-signal/20 blur-[90px]" />
            <AnimatePresence mode="wait" initial={false}>
              {status === 'sent' ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="relative flex min-h-[420px] flex-col items-start justify-center"
                  role="status"
                >
                  <motion.svg viewBox="0 0 52 52" className="h-16 w-16 text-signal" initial="a" animate="b">
                    <motion.circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="1.5" variants={{ a: { pathLength: 0 }, b: { pathLength: 1 } }} transition={{ duration: 0.8, ease: EASE }} />
                    <motion.path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" variants={{ a: { pathLength: 0 }, b: { pathLength: 1 } }} transition={{ duration: 0.5, delay: 0.6, ease: EASE }} />
                  </motion.svg>
                  <h3 className="t-wide mt-8 text-4xl md:text-5xl">Message sent.</h3>
                  <p className="mt-4 max-w-[34ch] text-bone-dim">Thanks for reaching out. I usually reply within 24 to 48 hours.</p>
                  <button onClick={() => setStatus('idle')} className="btn-pill mt-8 !py-2.5">Send another</button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  noValidate
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="relative space-y-9"
                >
                  <div className="grid gap-9 sm:grid-cols-2">
                    <Field label="Your name" name="name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
                    <Field label="Email" name="email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
                  </div>
                  <Field label="Tell me about the project" name="message" as="textarea" rows={4} value={form.message} onChange={set('message')} error={errors.message} />
                  <input type="text" name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => set('company')(e.target.value)} className="hidden" aria-hidden="true" />
                  {status === 'error' && (
                    <p className="rounded-xl border border-signal/40 bg-signal/10 px-4 py-3 text-sm text-bone" role="alert">
                      Couldn't send right now.{' '}
                      <a href={mailto()} className="underline underline-offset-4">Send it from your email app instead</a>.
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="text-sm text-mute">Replies within 24–48 hours.</span>
                    <Magnetic>
                      <button type="submit" disabled={status === 'sending'} className="btn-pill border-signal bg-signal !text-ink before:!bg-bone disabled:opacity-70">
                        {status === 'sending' ? (
                          <>
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-ink/30 border-t-ink" /> Sending
                          </>
                        ) : (
                          <>Send message <span aria-hidden="true">→</span></>
                        )}
                      </button>
                    </Magnetic>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
