import { useEffect, useState, type CSSProperties } from 'react'

export interface SplitFlapTextProps {
  words: string[]
  flipDuration?: number // seconds per flap
  stagger?: number // seconds between tiles
  cycleDelay?: number // ms a finished word stays
  charset?: 'alphanumeric' | 'alpha' | 'numeric' | (string & {})
  flipsPerChar?: number
  order?: 'left' | 'right' | 'center' | 'random'
  align?: 'left' | 'center' | 'right'
  tileStyle?: 'board' | 'flat'
  tileColor?: string
  textColor?: string
  glare?: number // 0..1
  depth?: number // 0..1
  tileRadius?: number
  gap?: number
  fontSize?: number
  loop?: boolean
  padTo?: number
  intro?: boolean
}

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const SETS: Record<string, string> = { alpha: ALPHA, numeric: '0123456789', alphanumeric: `${ALPHA}0123456789` }
const TILE_RATIO = 0.78 // tile width relative to font size

function cells(word: string, length: number, align: string) {
  const chars = Array.from(word.toUpperCase())
  const free = Math.max(0, length - chars.length)
  const before = align === 'right' ? free : align === 'center' ? Math.floor(free / 2) : 0
  return [...Array(before).fill(' '), ...chars, ...Array(free - before).fill(' ')]
}

export default function SplitFlapText({
  words,
  flipDuration = 0.12,
  stagger = 0.06,
  cycleDelay = 2400,
  charset = 'alphanumeric',
  flipsPerChar = 8,
  order = 'left',
  align = 'left',
  tileStyle = 'board',
  tileColor = '#111827',
  textColor = '#f8fafc',
  glare = 0,
  depth = 0.5,
  tileRadius = 8,
  gap = 6,
  fontSize = 52,
  loop = true,
  padTo = 0,
  intro = true,
}: SplitFlapTextProps) {
  const length = Math.max(padTo, ...words.map((w) => Array.from(w).length))
  const list = words.join('\n')
  const [shown, setShown] = useState<string[]>(() => cells(intro ? '' : (words[0] ?? ''), length, align))

  useEffect(() => {
    const all = list.split('\n')
    const pool = SETS[charset] ?? charset
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const flips = still ? 0 : flipsPerChar
    let index = 0
    let from = cells(intro ? '' : all[0], length, align)
    let current = [...from]
    let frame = 0
    let timer = 0

    const play = () => {
      const to = cells(all[index], length, align)
      const ranks = to.map((_, i) =>
        order === 'right' ? length - 1 - i
          : order === 'center' ? Math.abs(i - (length - 1) / 2)
          : order === 'random' ? Math.random() * length
          : i)
      const steps = to.map(() => -1)
      let start = 0

      const tick = (now: number) => {
        start ||= now
        let done = true
        const next = [...current]
        to.forEach((target, i) => {
          if (target === from[i]) return
          const delay = still ? 0 : ranks[i] * stagger
          const step = Math.floor(((now - start) / 1000 - delay) / flipDuration)
          if (step < flips) done = false
          if (step < 0 || step === steps[i]) return
          steps[i] = step
          next[i] = step >= flips ? target : pool[Math.floor(Math.random() * pool.length)]
        })
        if (next.some((c, i) => c !== current[i])) setShown((current = next))
        if (!done) {
          frame = requestAnimationFrame(tick)
          return
        }
        from = to
        if (all.length < 2 || (!loop && index === all.length - 1)) return
        timer = window.setTimeout(() => {
          index = (index + 1) % all.length
          play()
        }, cycleDelay)
      }
      frame = requestAnimationFrame(tick)
    }

    setShown(current)
    play()
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [list, length, flipDuration, stagger, cycleDelay, charset, flipsPerChar, order, align, loop, intro])

  // shrink the tiles when the row would be wider than its container
  const size = `min(${fontSize}px, calc((100cqw - ${(length - 1) * gap}px) / ${length * TILE_RATIO}))`

  return (
    <div className="@container w-full">
      <span className="sr-only">{words.join(', ')}</span>
      <div
        aria-hidden="true"
        className={`flex ${align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start'}`}
        style={{ gap, fontSize: size, color: textColor, '--flip': `${flipDuration}s` } as CSSProperties}
      >
        {shown.map((char, i) => (
          <span
            key={i}
            className="relative flex h-[1.3em] shrink-0 items-center justify-center overflow-hidden font-mono font-bold leading-none perspective-[4em]"
            style={{
              width: `${TILE_RATIO}em`,
              background: tileColor,
              borderRadius: tileRadius,
              boxShadow: `0 ${depth * 8}px ${depth * 16}px rgb(0 0 0 / ${depth * 0.6})`,
            }}
          >
            <span key={char} className="inline-block animate-flap">{char}</span>
            {tileStyle === 'board' && (
              <>
                <span className="absolute inset-x-0 top-0 h-1/2 bg-white/5" />
                <span className="absolute inset-x-0 top-1/2 h-px bg-black/60" />
              </>
            )}
            {glare > 0 && (
              <span className="absolute inset-0 bg-linear-to-br from-white/60 to-transparent" style={{ opacity: glare }} />
            )}
          </span>
        ))}
      </div>
    </div>
  )
}
