"use client"

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { useEffect, useRef } from "react"

export function formatTimingFigure(value: unknown): string | null {
  const seconds = Number(value)
  if (!Number.isFinite(seconds) || seconds <= 0) return null
  const totalSeconds = Math.round(seconds)
  if (totalSeconds < 60) return `${Number(Math.max(0.1, seconds).toFixed(1))}s`
  if (totalSeconds < 3600) {
    const minutes = Math.floor(totalSeconds / 60)
    const rest = totalSeconds % 60
    return rest ? `${minutes}m ${rest}s` : `${minutes}m`
  }
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`
}

export function ScoreRing({
  value,
  label,
  max = 100,
  displayValue,
  displayLabel,
}: {
  value: number
  label: string
  max?: number
  displayValue?: string | null
  displayLabel?: string
}) {
  const r = 70
  const circumference = 2 * Math.PI * r
  const upper = max > 0 ? max : 100
  const mv = useMotionValue(0)
  const rounded = useTransform(mv, (v) => Math.round(v))
  const offset = useTransform(mv, (v) => circumference * (1 - Math.min(Math.max(v / upper, 0), 1)))
  const isTiming = Boolean(displayValue)

  useEffect(() => {
    const c = animate(mv, value, { duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.3 })
    return () => c.stop()
  }, [mv, value])

  return (
    <div className="relative size-44 shrink-0 md:size-52">
      <Burst />
      <svg viewBox="0 0 160 160" className="relative size-full -rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--muted)" strokeWidth="10" />
        {isTiming ? (
          <circle cx="80" cy="80" r={r} fill="none" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round" opacity="0.6" />
        ) : (
          <motion.circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset: offset }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {isTiming ? (
          <span className="max-w-32 text-center text-4xl font-semibold tracking-tight md:text-5xl">{displayValue}</span>
        ) : (
          <motion.span className="text-5xl font-semibold tabular-nums tracking-tight md:text-6xl">{rounded}</motion.span>
        )}
        <span className="mt-1 max-w-28 text-center text-xs leading-tight text-muted-foreground">
          {isTiming ? displayLabel : label}
        </span>
      </div>
      <span className="sr-only">
        {isTiming ? `${displayLabel}: ${displayValue}` : `${label}: ${value} out of ${upper}`}
      </span>
    </div>
  )
}

function Burst() {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || reduce) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const styles = getComputedStyle(document.documentElement)
    const colors = [styles.getPropertyValue("--primary").trim(), styles.getPropertyValue("--accent").trim()]
    const size = canvas.clientWidth
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.scale(dpr, dpr)
    const parts = Array.from({ length: 70 }, () => {
      const a = Math.random() * Math.PI * 2
      const s = 2 + Math.random() * 4.5
      return { x: size / 2, y: size / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 1.5 + Math.random() * 3, c: colors[Math.random() < 0.5 ? 0 : 1] }
    })
    let raf = 0
    let start = 0
    const tick = (now: number) => {
      if (!start) start = now
      const t = (now - start) / 1400
      ctx.clearRect(0, 0, size, size)
      for (const p of parts) {
        p.vx *= 0.96
        p.vy *= 0.96 + 0.04
        p.x += p.vx
        p.y += p.vy
        ctx.globalAlpha = Math.max(0, 1 - t)
        ctx.fillStyle = p.c
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    const delay = setTimeout(() => (raf = requestAnimationFrame(tick)), 1700)
    return () => {
      clearTimeout(delay)
      cancelAnimationFrame(raf)
    }
  }, [reduce])
  return <canvas ref={ref} className="pointer-events-none absolute -inset-16 size-[calc(100%+8rem)]" aria-hidden="true" />
}
