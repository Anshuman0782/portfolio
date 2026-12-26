import { useMemo } from 'react'

// Generative cover art for projects that don't have screenshots yet.
export function coverCanvas(project, w = 1600, h = 1000) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  const accent = project.accent || '#FF4D1F'
  g.fillStyle = '#0F0F11'
  g.fillRect(0, 0, w, h)

  const rg = g.createRadialGradient(w * 0.72, h * 0.3, 0, w * 0.72, h * 0.3, w * 0.7)
  rg.addColorStop(0, accent + 'AA')
  rg.addColorStop(0.45, accent + '22')
  rg.addColorStop(1, '#0F0F1100')
  g.fillStyle = rg
  g.fillRect(0, 0, w, h)

  // fine grid
  g.strokeStyle = 'rgba(237,232,223,0.07)'
  g.lineWidth = 1
  const step = w / 24
  for (let x = 0; x <= w; x += step) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke()
  }
  for (let y = 0; y <= h; y += step) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke()
  }

  // concentric rings (signal)
  g.strokeStyle = 'rgba(237,232,223,0.22)'
  for (let i = 1; i < 7; i++) {
    g.beginPath()
    g.arc(w * 0.72, h * 0.3, i * w * 0.055, 0, Math.PI * 2)
    g.stroke()
  }
  g.fillStyle = accent
  g.beginPath(); g.arc(w * 0.72, h * 0.3, w * 0.012, 0, Math.PI * 2); g.fill()

  // monogram
  const initials = project.mono || project.title.split(/\s+/).map((s) => s[0]).join('').slice(0, 2).toUpperCase()
  g.fillStyle = '#EDE8DF'
  g.font = `800 ${h * 0.52}px Archivo, Arial Black, sans-serif`
  g.textBaseline = 'alphabetic'
  g.fillText(initials, w * 0.05, h * 0.9)

  g.font = `500 ${h * 0.035}px "Geist Mono", monospace`
  g.fillStyle = 'rgba(237,232,223,0.7)'
  g.fillText(project.title.toUpperCase(), w * 0.055, h * 0.1)
  g.fillText((project.stack || []).slice(0, 3).join(' · ').toUpperCase(), w * 0.055, h * 0.1 + h * 0.05)
  return c
}

export default function Cover({ project, className = '' }) {
  const src = useMemo(() => coverCanvas(project).toDataURL('image/jpeg', 0.85), [project])
  return <img src={src} alt={`${project.title} cover`} className={className} draggable="false" />
}

export function ProjectImage({ project, index = 0, className = '', ...rest }) {
  const im = project.images?.[index]
  if (!im) return <Cover project={project} className={className} />
  return <img src={im.src} alt={`${project.title} screenshot ${index + 1}`} className={className} loading="lazy" draggable="false" {...rest} />
}
