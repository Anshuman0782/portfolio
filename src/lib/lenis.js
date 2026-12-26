import Lenis from 'lenis'
import { field, reducedMotion } from './store'

let lenis = null

export function initLenis() {
  if (lenis || reducedMotion()) return lenis
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 })
  lenis.on('scroll', (e) => {
    field.scrollVel = e.velocity || 0
  })
  const raf = (t) => {
    lenis?.raf(t)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
  return lenis
}

export const getLenis = () => lenis

export function scrollToId(id, opts = {}) {
  const el = id === 'top' ? 0 : document.getElementById(id)
  if (el === null || el === undefined) return
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts })
  else if (el === 0) window.scrollTo({ top: 0, behavior: 'smooth' })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function scrollTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true })
  else window.scrollTo(0, 0)
}
