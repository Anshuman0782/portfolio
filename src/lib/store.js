// Tiny mutable stores shared between the DOM and the WebGL layers.
// WebGL reads these every frame, so they avoid React re-renders.

import { useEffect, useState } from 'react'

// Global particle field: which shape to morph into
export const field = {
  target: 0, // shape index (see SignalField SHAPES)
  pointer: { x: 0, y: 0 }, // normalised -1..1
  scrollVel: 0,
  ready: false, // loader finished: particles implode into place
  hero: 0, // 0..1 scroll progress through the hero
  shocks: [], // click shockwaves { x, y (ndc), t (performance.now) }
  pulse: 0, // time of the last click near the core
  spot: [0.58, 0], // hero core position in ndc
}

export function shock(x, y) {
  field.shocks.unshift({ x, y, t: performance.now() })
  field.shocks.length = Math.min(field.shocks.length, 4)
  // clicks near the hero core make it pulse
  if (field.target === 0 && Math.hypot(x - field.spot[0], y - field.spot[1]) < 0.3) field.pulse = performance.now()
}

// Work-index hover preview
export const preview = { active: false, index: -1 }

// Simple event bus
const listeners = new Map()
export function emit(type, detail) {
  ;(listeners.get(type) || []).forEach((fn) => fn(detail))
}
export function on(type, fn) {
  if (!listeners.has(type)) listeners.set(type, new Set())
  listeners.get(type).add(fn)
  return () => listeners.get(type).delete(fn)
}

export function useMedia(query, initial = false) {
  const [match, setMatch] = useState(() =>
    typeof window === 'undefined' ? initial : window.matchMedia(query).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(query)
    const fn = () => setMatch(mq.matches)
    fn()
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [query])
  return match
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isTouch = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

export function useClock(timeZone) {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 10_000)
    return () => clearInterval(id)
  }, [])
  return t
}
