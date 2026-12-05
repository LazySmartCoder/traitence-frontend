"use client"

import { type RefObject, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

type Particle = {
  theta: number
  layer: number
  seed: number
  size: number
  accent: boolean
  form: number
  x: number
  y: number
  vx: number
  vy: number
  dim: number
}

type Point = { x: number; y: number }

// Each formation maps a particle's seeds to a point in unit space (~[-1, 1]).
const FORMATIONS: ((p: Particle, t: number) => Point)[] = [
  // think — two hemispheres
  (p, t) => {
    const side = p.seed < 0.5 ? -1 : 1
    const r = p.layer * 0.6 * (1 + 0.07 * Math.sin(6 * p.theta + t * 1.2))
    return { x: side * 0.52 + Math.cos(p.theta) * r * 0.85, y: Math.sin(p.theta) * r * 1.1 }
  },
  // feel — concentric ripples
  (p, t) => {
    const ring = Math.floor(p.layer * 3.999)
    const r = (0.28 + ring * 0.24) * (1 + 0.05 * Math.sin(3 * p.theta - t * 2 + ring)) + (p.seed - 0.5) * 0.05
    return { x: Math.cos(p.theta) * r, y: Math.sin(p.theta) * r }
  },
  // decide — two-arm spiral
  (p, t) => {
    const arm = p.seed < 0.5 ? 0 : Math.PI
    const k = p.layer
    const a = arm + k * 4.4 + t * 0.18
    const j = Math.sin(p.theta * 7) * 0.07 * k
    return { x: Math.cos(a) * (k + j), y: Math.sin(a) * (k + j) }
  },
  // connect — overlapping rings
  (p, t) => {
    const c = p.seed < 0.5 ? -0.36 : 0.36
    const rr = 0.6 + (p.layer - 0.5) * 0.2 + 0.03 * Math.sin(t * 1.5 + p.theta * 4)
    return { x: c + Math.cos(p.theta) * rr, y: Math.sin(p.theta) * rr }
  },
  // grow — blooming flower
  (p, t) => {
    const f = 1 + 0.2 * Math.sin(5 * p.theta + t * 0.6) + 0.06 * Math.sin(7 * p.theta - t * 0.9)
    const r = p.layer * f
    return { x: Math.cos(p.theta) * r, y: Math.sin(p.theta) * r }
  },
]

export function ParticleField({
  className,
  count = 320,
  formation = 0,
  anchorRef,
}: {
  className?: string
  count?: number
  formation?: number
  anchorRef?: RefObject<HTMLElement | null>
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const formationRef = useRef(formation)

  useEffect(() => {
    formationRef.current = formation
  }, [formation])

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
    let lastMove = -10
    let current = formationRef.current
    let switchAt = 0
    const anchor = { x: 0, y: 0, rx: 0, ry: 0 }
    const pointer = { x: -9999, y: -9999 }
    const pulses: { a: Particle; b: Particle; start: number }[] = []
    const ripples: { x: number; y: number; start: number }[] = []

    const isSmall = window.innerWidth < 640
    const total = isSmall ? Math.round(count * 0.68) : count

    const particles: Particle[] = Array.from({ length: total }, () => ({
      theta: Math.random() * Math.PI * 2,
      layer: Math.sqrt(Math.random()) * 0.9 + 0.1,
      seed: Math.random(),
      size: 0.8 + Math.random() * 1.6,
      accent: Math.random() < 0.2,
      form: current,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      dim: 1,
    }))

    const measure = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const el = anchorRef?.current
      if (el) {
        const a = el.getBoundingClientRect()
        anchor.x = a.left - rect.left + a.width / 2
        anchor.y = a.top - rect.top + a.height / 2
        anchor.rx = a.width * 0.56
        anchor.ry = a.height * 0.62
      } else {
        anchor.x = w / 2
        anchor.y = h / 2
        anchor.rx = 0
        anchor.ry = 0
      }
    }

    const scatter = () => {
      for (const p of particles) {
        const a = Math.random() * Math.PI * 2
        const d = Math.max(w, h) * (0.6 + Math.random() * 0.4)
        p.x = anchor.x + Math.cos(a) * d
        p.y = anchor.y + Math.sin(a) * d
      }
    }

    const frame = (now: number) => {
      const t = now / 1000

      if (formationRef.current !== current) {
        current = formationRef.current
        switchAt = t
      }

      const portrait = w < h
      const R = portrait ? Math.min(w * 0.47, h * 0.34) : Math.min(h * 0.4, w * 0.3)
      const sx = portrait ? 1 : Math.min(1.55, (w / Math.max(h, 1)) * 0.8)
      const breathe = 1 + 0.03 * Math.sin(t * 0.9)
      const rot = t * 0.04
      const cosR = Math.cos(rot)
      const sinR = Math.sin(rot)

      const idle = t - lastMove > 2.5
      const gx = idle ? anchor.x + Math.sin(t * 0.45) * R * 1.05 * sx : pointer.x
      const gy = idle ? anchor.y + Math.sin(t * 0.7 + 1) * R * 0.7 : pointer.y
      const gRadius = idle ? 80 : 120
      const gForce = idle ? 1.6 : 3.2

      for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].start > 1.4) ripples.splice(i, 1)

      ctx.clearRect(0, 0, w, h)

      for (const p of particles) {
        if (p.form !== current && t - switchAt > p.seed * 0.7) p.form = current
        const u = FORMATIONS[p.form % FORMATIONS.length](p, t)
        const ux = u.x * cosR - u.y * sinR
        const uy = u.x * sinR + u.y * cosR
        const tx = anchor.x + ux * R * sx * breathe
        const ty = anchor.y + uy * R * breathe

        let ax = (tx - p.x) * 0.03
        let ay = (ty - p.y) * 0.03

        const dx = p.x - gx
        const dy = p.y - gy
        const d = Math.hypot(dx, dy)
        if (d < gRadius && d > 0.01) {
          const force = (1 - d / gRadius) * gForce
          ax += (dx / d) * force
          ay += (dy / d) * force
        }

        for (const r of ripples) {
          const age = t - r.start
          const ring = age * 520
          const rdx = p.x - r.x
          const rdy = p.y - r.y
          const rd = Math.hypot(rdx, rdy)
          const gap = Math.abs(rd - ring)
          if (gap < 46 && rd > 0.01) {
            const f = (1 - gap / 46) * 7 * (1 - age / 1.4)
            ax += (rdx / rd) * f
            ay += (rdy / rd) * f
          }
        }

        p.vx = (p.vx + ax) * 0.85
        p.vy = (p.vy + ay) * 0.85
        p.x += p.vx
        p.y += p.vy

        if (anchor.rx > 0) {
          const ex = (p.x - anchor.x) / anchor.rx
          const ey = (p.y - anchor.y) / anchor.ry
          const e = ex * ex + ey * ey
          p.dim = e < 1 ? 0.22 + 0.78 * e : 1
        } else p.dim = 1
      }

      ctx.lineWidth = 0.6
      ctx.strokeStyle = primary
      const max = isSmall ? 34 : 40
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
            ctx.globalAlpha = (1 - d / max) * 0.3 * Math.min(a.dim, b.dim)
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
            if (pulses.length < 14 && Math.random() < 0.0009) pulses.push({ a, b, start: t })
          }
        }
      }

      for (const p of particles) {
        ctx.globalAlpha = (p.accent ? 1 : 0.85) * p.dim
        ctx.fillStyle = p.accent ? accent : primary
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.accent ? p.size * 1.6 : p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i]
        const k = (t - pulse.start) / 0.9
        if (k >= 1 || Math.hypot(pulse.a.x - pulse.b.x, pulse.a.y - pulse.b.y) > max * 1.3) {
          pulses.splice(i, 1)
          continue
        }
        const x = pulse.a.x + (pulse.b.x - pulse.a.x) * k
        const y = pulse.a.y + (pulse.b.y - pulse.a.y) * k
        const fade = Math.sin(k * Math.PI) * Math.min(pulse.a.dim, pulse.b.dim)
        ctx.globalAlpha = fade * 0.9
        ctx.strokeStyle = primary
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(pulse.a.x, pulse.a.y)
        ctx.lineTo(pulse.b.x, pulse.b.y)
        ctx.stroke()
        ctx.fillStyle = accent
        ctx.globalAlpha = fade * 0.35
        ctx.beginPath()
        ctx.arc(x, y, 7, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = fade
        ctx.beginPath()
        ctx.arc(x, y, 2.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.lineWidth = 0.6

      for (const r of ripples) {
        const age = (t - r.start) / 1.4
        ctx.globalAlpha = (1 - age) * 0.35
        ctx.strokeStyle = primary
        ctx.beginPath()
        ctx.arc(r.x, r.y, age * 1.4 * 520, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      if (running && !reduce) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(frame)
    }

    const local = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, inside: e.clientY >= rect.top && e.clientY <= rect.bottom }
    }
    const onMove = (e: PointerEvent) => {
      const p = local(e)
      pointer.x = p.x
      pointer.y = p.y
      lastMove = performance.now() / 1000
    }
    const onDown = (e: PointerEvent) => {
      const p = local(e)
      if (!p.inside || reduce) return
      ripples.push({ x: p.x, y: p.y, start: performance.now() / 1000 })
      if (ripples.length > 4) ripples.shift()
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }
    const touchPos = (e: TouchEvent) => {
      const touch = e.touches[0] ?? e.changedTouches[0]
      if (!touch) return null
      const rect = canvas.getBoundingClientRect()
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
        inside: touch.clientY >= rect.top && touch.clientY <= rect.bottom,
      }
    }
    const onTouchStart = (e: TouchEvent) => {
      const p = touchPos(e)
      if (!p) return
      pointer.x = p.x
      pointer.y = p.y
      lastMove = performance.now() / 1000
    }
    const onTouchMove = (e: TouchEvent) => {
      const p = touchPos(e)
      if (!p) return
      pointer.x = p.x
      pointer.y = p.y
      lastMove = performance.now() / 1000
    }
    const onTouchEnd = () => {
      lastMove = performance.now() / 1000
    }

    measure()
    scatter()
    if (reduce) {
      for (let i = 0; i < 240; i++) frame(i * 16)
    } else start()

    const ro = new ResizeObserver(measure)
    ro.observe(canvas)
    if (anchorRef?.current) ro.observe(anchorRef.current)
    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting
      if (running && !reduce) start()
    })
    io.observe(canvas)
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: true })
    window.addEventListener("touchend", onTouchEnd, { passive: true })
    document.addEventListener("pointerleave", onLeave)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("touchend", onTouchEnd)
      document.removeEventListener("pointerleave", onLeave)
    }
  }, [count, anchorRef])

  return <canvas ref={ref} className={cn("block size-full", className)} aria-hidden="true" />
}
