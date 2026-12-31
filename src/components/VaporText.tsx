import { useEffect, useRef, useState } from 'react'

export interface VaporTextProps {
  words: string[]
  color?: string
  vaporColor?: string
  fontSize?: number
  fontWeight?: number
  sweep?: 'left' | 'right'
  align?: 'left' | 'center' | 'right'
  uppercase?: boolean
  // particles
  density?: number
  particleSize?: number
  spread?: number
  rise?: number
  turbulence?: number
  diffusion?: number
  grain?: number
  // timing (seconds, except stagger and overlap which are ratios)
  stagger?: number
  condense?: number
  hold?: number
  dissolve?: number
  overlap?: number
  // pointer
  breath?: number
  breathRadius?: number
  recovery?: number
  area?: 'parent' | 'self'
  // behaviour
  loop?: boolean
  startOnView?: boolean
  interactive?: boolean
  clickAdvance?: boolean
  pauseOnHover?: boolean
  paused?: boolean
  className?: string
}

type Particle = { x: number; y: number; order: number; a: number; b: number; c: number; ox: number; oy: number }

const MAX_PARTICLES = 8000
const SHADES = 16
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (p: number) => p * p * (3 - 2 * p)

function mix(from: string, to: string, t: number) {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const [f, s] = [rgb(from), rgb(to)]
  return `rgb(${f.map((v, i) => Math.round(v + (s[i] - v) * t)).join(',')})`
}

export default function VaporText({
  words,
  color = '#FFFFFF',
  vaporColor = '#B19EEF',
  fontSize = 112,
  fontWeight = 700,
  sweep = 'left',
  align = 'center',
  uppercase = false,
  density = 1,
  particleSize = 1.2,
  spread = 1.2,
  rise = 1,
  turbulence = 0.8,
  diffusion = 0.35,
  grain = 1,
  stagger = 0.8,
  condense = 1.8,
  hold = 2.4,
  dissolve = 2,
  overlap = 0.6,
  breath = 1,
  breathRadius = 0.8,
  recovery = 1.2,
  area = 'parent',
  loop = true,
  startOnView = true,
  interactive = true,
  clickAdvance = true,
  pauseOnHover = true,
  paused = false,
  className = '',
}: VaporTextProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const text = words.map((w) => (uppercase ? w.toUpperCase() : w)).join('\n')

  useEffect(() => {
    const canvas = canvasRef.current
    const box = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (still || !canvas || !box || !ctx) return

    const list = text.split('\n')
    const target = area === 'parent' ? (box.parentElement ?? box) : box
    const shades = Array.from({ length: SHADES }, (_, i) => mix(color, vaporColor, i / (SHADES - 1)))
    const cycle = condense + hold + dissolve * (1 - overlap)

    let clouds: Particle[][] = []
    let width = 0
    let height = 0
    let fs = fontSize
    let clock = paused ? condense : 0
    let last = 0
    let frame = 0
    let visible = !startOnView
    let hovered = false
    let pointer: { x: number; y: number } | null = null

    const build = () => {
      width = box.clientWidth
      if (!width) return
      const off = document.createElement('canvas')
      const o = off.getContext('2d', { willReadFrequently: true })!
      const family = getComputedStyle(canvas).fontFamily
      const font = () => `${fontWeight} ${fs}px ${family}`
      fs = fontSize
      o.font = font()
      const widest = Math.max(...list.map((w) => o.measureText(w).width))
      fs = Math.floor(fontSize * Math.min(1, (width * 0.9) / widest))
      height = Math.ceil(fs * 2.4)

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      off.width = width
      off.height = height

      clouds = list.map((word) => {
        o.clearRect(0, 0, width, height)
        o.font = font()
        o.textBaseline = 'middle'
        o.textAlign = align
        const x = align === 'left' ? width * 0.05 : align === 'right' ? width * 0.95 : width / 2
        o.fillText(word, x, height / 2)
        const pixels = o.getImageData(0, 0, width, height).data

        const sample = (step: number) => {
          const points: [number, number][] = []
          for (let py = 0; py < height; py += step)
            for (let px = 0; px < width; px += step)
              if (pixels[(Math.floor(py) * width + Math.floor(px)) * 4 + 3] > 128) points.push([px, py])
          return points
        }
        let step = Math.max(1, 2 / Math.sqrt(density))
        let points = sample(step)
        while (points.length > MAX_PARTICLES) points = sample((step *= 1.15))

        const xs = points.map((p) => p[0])
        const min = Math.min(...xs)
        const span = Math.max(...xs) - min || 1
        return points.map(([px, py]) => {
          const n = (px - min) / span
          const order = clamp((sweep === 'left' ? n : 1 - n) * 0.85 + Math.random() * 0.15)
          return { x: px, y: py, order, a: Math.random() - 0.5, b: Math.random(), c: Math.random(), ox: 0, oy: 0 }
        })
      })
    }

    const draw = (index: number, t: number, dt: number) => {
      const stays = !loop && index === list.length - 1
      const forming = t < condense
      const leaving = !stays && t > condense + hold
      const u = forming ? t / condense : leaving ? (t - condense - hold) / dissolve : 1
      const decay = Math.exp((-4 * dt) / recovery)
      const radius = breathRadius * fs

      for (const p of clouds[index]) {
        const q = ease(clamp(u * (1 + stagger) - p.order * stagger))
        // v: 0 = solid letter, 1 = fully vapor
        const v = forming ? 1 - q : leaving ? q : 0

        p.ox *= decay
        p.oy *= decay
        if (pointer && interactive) {
          const dx = p.x + p.ox - pointer.x
          const dy = p.y + p.oy - pointer.y
          const d = Math.hypot(dx, dy)
          if (d < radius && d > 0) {
            const push = (1 - d / radius) * breath * fs * 3 * dt
            p.ox += (dx / d) * push
            p.oy += (dy / d) * push - push * 0.3
          }
        }

        const stirred = clamp(Math.hypot(p.ox, p.oy) / (fs * 0.3))
        const haze = Math.max(v, stirred)
        const alpha = (1 - v * v) * (1 - stirred * 0.4) * (1 - grain * 0.35 * p.c * (0.3 + haze))
        if (alpha <= 0.01) continue

        const wave = turbulence * v * fs * 0.18
        const x = p.x + p.ox + p.a * spread * v * fs * 0.8 + Math.sin(p.y * 0.05 + clock * 2 + p.b * 6) * wave
          + p.a * diffusion * v * v * fs
        const y = p.y + p.oy + (forming ? 1 : -1) * rise * v * fs * (0.2 + p.b * 0.6)
          + Math.cos(p.x * 0.04 + clock * 1.6 + p.c * 6) * wave
        const size = particleSize * 1.6 * (1 + haze * diffusion)

        ctx.globalAlpha = alpha
        ctx.fillStyle = shades[Math.round(haze * (SHADES - 1))]
        ctx.fillRect(x - size / 2, y - size / 2, size, size)
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0)
      last = now
      if (!paused && !(pauseOnHover && hovered)) clock += dt
      const step = Math.floor(clock / cycle)
      const current = loop ? step % list.length : Math.min(step, list.length - 1)
      const t = clock - (loop ? step : current) * cycle

      ctx.clearRect(0, 0, width, height)
      if (clouds.length) {
        const tail = t + cycle
        const hasPrevious = loop ? step > 0 : step > 0 && step < list.length
        if (hasPrevious && tail < condense + hold + dissolve)
          draw((current - 1 + list.length) % list.length, tail, dt)
        draw(current, t, dt)
      }
      frame = requestAnimationFrame(tick)
    }

    const run = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (visible) frame = requestAnimationFrame(tick)
    }

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top }
      hovered = true
    }
    const leave = () => {
      pointer = null
      hovered = false
    }
    const click = () => {
      if (!clickAdvance || paused) return
      const step = Math.floor(clock / cycle)
      if (!loop && step >= list.length - 1) return
      const start = step * cycle
      // first click starts dissolving, a second one skips to the next word
      clock = clock - start < condense + hold ? start + condense + hold : start + cycle
    }

    const resize = new ResizeObserver(() => {
      if (box.clientWidth !== width) build()
    })
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })

    build()
    // redraw once the web font (needed for Lao) has arrived
    let alive = true
    document.fonts.load(`${fontWeight} ${fontSize}px "Noto Sans Lao"`, text).then(() => alive && build())
    resize.observe(box)
    view.observe(box)
    run()
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerleave', leave)
    target.addEventListener('click', click)

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerleave', leave)
      target.removeEventListener('click', click)
    }
  }, [still, text, color, vaporColor, fontSize, fontWeight, sweep, align, density, particleSize, spread, rise,
    turbulence, diffusion, grain, stagger, condense, hold, dissolve, overlap, breath, breathRadius, recovery, area,
    loop, startOnView, interactive, clickAdvance, pauseOnHover, paused])

  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      <span className="sr-only">{words.join(', ')}</span>
      {still ? (
        <span aria-hidden="true" className="block py-10 text-center text-5xl font-bold" style={{ color }}>
          {text.split('\n')[0]}
        </span>
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" className="block w-full" />
      )}
    </div>
  )
}
