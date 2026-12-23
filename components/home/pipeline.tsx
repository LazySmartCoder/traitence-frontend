"use client"

import { motion, useScroll, useTransform } from "motion/react"
import { useLenis } from "lenis/react"
import { useEffect, useRef, type ReactNode } from "react"

type Step = {
  id: string
  line: ReactNode
}

const STEPS: Step[] = [
  {
    id: "mission",
    line: (
      <>
        <span className="text-primary">Self-discovery</span>, made accessible to everyone.
      </>
    ),
  },
  {
    id: "share",
    line: (
      <>
        Your strengths, postable on <span className="text-primary">LinkedIn</span> and your{" "}
        <span className="text-primary">r&eacute;sum&eacute;</span>.
      </>
    ),
  },
  {
    id: "assessments",
    line: (
      <>
        <span className="text-primary">20+ assessments.</span> Five lenses into who you are.
      </>
    ),
  },
  {
    id: "fresh",
    line: (
      <>
        Every time you take it, the <span className="text-primary">questions change.</span>
      </>
    ),
  },
  {
    id: "ai",
    line: (
      <>
        <span className="text-primary">TraitenceAI</span> helps you understand what your results mean.
      </>
    ),
  },
  {
    id: "trust",
    line: (
      <>
        Designed with <span className="text-primary">clinical experts</span>. Built for <span className="text-primary">clarity.</span>
      </>
    ),
  },
  {
    id: "ready",
    line: (
      <>
        Click &ldquo;<span className="text-primary">Decode</span>&rdquo; at the top.
      </>
    ),
  },
]

export function Pipeline() {
  const containerRef = useRef<HTMLDivElement>(null)
  const lenis = useLenis()

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const cards = Array.from(container.querySelectorAll<HTMLElement>("[data-deck-card]"))
    if (cards.length < 2) return

    let lockedUntil = 0
    let touchY: number | null = null

    const getTops = () => cards.map((card) => card.offsetTop)
    const stickyTop = () => (cards[0] ? parseFloat(getComputedStyle(cards[0]).top) || 0 : 0)

    const activeIndex = () => {
      const y = window.scrollY + stickyTop() + 2
      const tops = getTops()
      let idx = 0
      for (let i = 0; i < tops.length; i++) {
        if (y >= tops[i]) idx = i
      }
      const lastTop = tops[tops.length - 1]
      if (window.scrollY >= lastTop - stickyTop() - 2) idx = tops.length - 1
      return idx
    }

    const inSection = () => {
      const tops = getTops()
      if (!tops.length) return false
      const y = window.scrollY
      const start = tops[0] - stickyTop() - 8
      const end = tops[tops.length - 1] - stickyTop() + 8
      return y >= start && y < end
    }

    const scrollTo = (top: number, duration: number) => {
      const maxY = document.documentElement.scrollHeight - window.innerHeight
      const clamped = Math.min(maxY, Math.max(0, top))
      if (lenis) lenis.scrollTo(clamped, { duration, lock: true, force: true })
      else window.scrollTo({ top: clamped, behavior: "smooth" })
    }

    const step = (dir: 1 | -1) => {
      const tops = getTops()
      const idx = activeIndex()
      const next = Math.min(tops.length - 1, Math.max(0, idx + dir))
      if (next === idx) return false
      scrollTo(tops[next] - stickyTop(), 0.75)
      return true
    }

    const onWheel = (e: WheelEvent) => {
      if (!inSection()) return
      if (Math.abs(e.deltaY) < 10) return
      e.preventDefault()
      if (Date.now() < lockedUntil) return
      const dir: 1 | -1 = e.deltaY > 0 ? 1 : -1
      if (step(dir)) {
        lockedUntil = Date.now() + 900
        return
      }
      const tops = getTops()
      lockedUntil = Date.now() + 500
      scrollTo(
        dir === 1
          ? tops[tops.length - 1] - stickyTop() + window.innerHeight * 0.7
          : tops[0] - stickyTop() - window.innerHeight * 0.7,
        0.55,
      )
    }

    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (touchY == null || !inSection()) return
      const endY = e.changedTouches[0]?.clientY ?? touchY
      const delta = touchY - endY
      touchY = null
      if (Math.abs(delta) < 28) return
      if (Date.now() < lockedUntil) return
      const dir: 1 | -1 = delta > 0 ? 1 : -1
      if (step(dir)) lockedUntil = Date.now() + 900
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchend", onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchend", onTouchEnd)
    }
  }, [lenis])

  return (
    <section aria-label="Why Traitence" className="relative bg-muted/30">
      <div ref={containerRef} className="mx-auto max-w-6xl px-4 pb-8 pt-8 md:px-8 md:pb-12 md:pt-12">
        {STEPS.map((step, index) => (
          <DeckCard key={step.id} step={step} index={index} total={STEPS.length} />
        ))}
      </div>
    </section>
  )
}

function DeckCard({
  step,
  index,
  total,
}: {
  step: Step
  index: number
  total: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  })

  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.96])
  const overlayOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.18])

  return (
    <div
      ref={ref}
      data-deck-card
      className="sticky top-16 flex h-[calc(100svh-4rem)] items-center py-3 md:py-5"
      style={{ zIndex: index + 1 }}
    >
      <motion.article
        style={{ scale }}
        className="relative flex h-full w-full origin-top flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-border/70 bg-card px-8 text-center shadow-[0_24px_70px_-24px_rgba(20,24,21,0.28)] md:rounded-[2.5rem] md:px-16"
      >
        <p className="absolute left-6 top-6 font-mono text-xs font-medium tracking-[0.2em] text-muted-foreground/60 md:left-10 md:top-10 md:text-sm">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
        <h3 className="max-w-4xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
          {step.line}
        </h3>
        <motion.div
          style={{ opacity: overlayOpacity }}
          className="pointer-events-none absolute inset-0 bg-foreground"
          aria-hidden="true"
        />
      </motion.article>
    </div>
  )
}
