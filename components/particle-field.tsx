"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const LOBES = [3, 5, 2, 4, 6]

export function ParticleField({ className, count = 230 }: { className?: string; count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const styles = getComputedStyle(document.documentElement)
    const primary = styles.getPropertyValue("--primary").trim() || "#244b37"
    const accent = styles.getPropertyValue("--accent").trim() || "#bce8a3"
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let w = 0
    let h = 0
    let raf = 0
    let running = true
    const mouse = { x: -9999, y: -9999 }

    const particles = Array.from({ length: count }, () => {
      const layer = Math.sqrt(Math.random()) * 0.92 + 0.08
      return {
        theta: Math.random() * Math.PI * 2,
        layer,
        size: 0.8 + Math.random() * 1.8,
        accent: Math.random() < 0.22,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        placed: false,
      }
    })

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const shape = (theta: number, n: number, t: number) =>
      1 + 0.15 * Math.sin(n * theta + t * 0.6) + 0.06 * Math.sin((n + 2) * theta - t * 0.9)

    let from = LOBES[0]
    let to = LOBES[1]
    let cycleStart = 0
    let lobeIndex = 1

    const frame = (now: number) => {
      const t = now / 1000
      if (!cycleStart) cycleStart = t
      const elapsed = t - cycleStart
      if (elapsed > 7) {
        from = to
        lobeIndex = (lobeIndex + 1) % LOBES.length
        to = LOBES[lobeIndex]
        cycleStart = t
      }
      const raw = Math.min(1, Math.max(0, elapsed / 2.8))
      const blend = raw * raw * (3 - 2 * raw)

      const cx = w / 2
      const cy = h / 2
      const R = Math.min(w, h) * 0.4

      ctx.clearRect(0, 0, w, h)

      for (const p of particles) {
        const swirl = p.theta + t * 0.06 * (1.2 - p.layer)
        const f = shape(p.theta, from, t) * (1 - blend) + shape(p.theta, to, t) * blend
        const r = R * p.layer * f
        const tx = cx + Math.cos(swirl) * r
        const ty = cy + Math.sin(swirl) * r * 0.94
        if (!p.placed) {
          p.x = cx + (Math.random() - 0.5) * w
          p.y = cy + (Math.random() - 0.5) * h
          p.placed = true
        }
        let ax = (tx - p.x) * 0.035
        let ay = (ty - p.y) * 0.035
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const d = Math.hypot(dx, dy)
        if (d < 120 && d > 0.01) {
          const force = (1 - d / 120) * 3.2
          ax += (dx / d) * force
          ay += (dy / d) * force
        }
        p.vx = (p.vx + ax) * 0.84
        p.vy = (p.vy + ay) * 0.84
        p.x += p.vx
        p.y += p.vy
      }

      ctx.lineWidth = 0.6
      ctx.strokeStyle = primary
      const max = 38
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const dx = a.x - b.x
          if (dx > max || dx < -max) continue
          const dy = a.y - b.y
          if (dy > max || dy < -max) continue
          const d = Math.hypot(dx, dy)
          if (d < max) {
            ctx.globalAlpha = (1 - d / max) * 0.28
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      for (const p of particles) {
        ctx.globalAlpha = p.accent ? 1 : 0.85
        ctx.fillStyle = p.accent ? accent : primary
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.accent ? p.size * 1.6 : p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (running && !reduce) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(frame)
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }
    const onLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }

    resize()
    if (reduce) {
      for (let i = 0; i < 120; i++) frame(i * 16)
    } else start()

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting
      if (running && !reduce) start()
    })
    io.observe(canvas)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerleave", onLeave)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerleave", onLeave)
    }
  }, [count])

  return <canvas ref={ref} className={cn("block size-full", className)} aria-hidden="true" />
}
