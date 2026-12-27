"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type ReactNode } from "react"

type Step = {
  id: string
  line: ReactNode
  action?: ReactNode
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
    id: "trust",
    line: (
      <>
        Designed with <span className="text-primary">clinical experts</span>. Built for <span className="text-primary">clarity.</span>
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
    id: "fresh",
    line: (
      <>
        Every time you take it, the <span className="text-primary">questions change.</span>
      </>
    ),
  },
  {
    id: "ready",
    line: (
      <>
        Now go <span className="text-primary">know yourself better.</span>
      </>
    ),
    action: (
      <Link
        href="/assessments"
        className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-accent px-8 py-3.5 text-base font-semibold text-foreground shadow-[0_12px_30px_-12px_rgba(36,75,55,0.5)] ring-1 ring-primary/10 transition-all duration-200 hover:scale-[1.03] hover:bg-accent/90 hover:shadow-[0_16px_34px_-12px_rgba(36,75,55,0.6)] motion-reduce:transition-none motion-reduce:hover:scale-100 md:px-10 md:py-4 md:text-lg"
      >
        Decode Myself
      </Link>
    ),
  },
]

const CARD_CLASSES =
  "relative flex h-full w-full origin-top flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-border/70 bg-card px-8 text-center shadow-[0_24px_70px_-24px_rgba(20,24,21,0.28)] md:rounded-[2.5rem] md:px-16"

export function Pipeline() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const getCards = () => Array.from(container.querySelectorAll<HTMLElement>("[data-deck-card]"))
    const getTops = () => {
      const base = container.getBoundingClientRect().top + window.scrollY
      return getCards().map((card) => base + card.offsetTop)
    }
    const stickyTop = () => {
      const first = getCards()[0]
      return first ? parseFloat(getComputedStyle(first).top) || 0 : 0
    }

    let raf = 0
    const update = () => {
      raf = 0
      const tops = getTops()
      if (tops.length < 2) return
      const y = window.scrollY + stickyTop() + 2
      let idx = 0
      for (let i = 0; i < tops.length; i++) if (y >= tops[i]) idx = i
      setActive(idx)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  return (
    <section aria-label="Why Traitence" className="relative bg-background">
      <div ref={containerRef} className="relative mx-auto max-w-6xl px-4 pb-8 pt-8 md:px-8 md:pb-12 md:pt-12">
        {STEPS.map((step, index) => (
          <DeckCard
            key={step.id}
            step={step}
            index={index}
            total={STEPS.length}
            isActive={active === index}
          />
        ))}
      </div>
    </section>
  )
}

function DeckCard({
  step,
  index,
  total,
  isActive,
}: {
  step: Step
  index: number
  total: number
  isActive: boolean
}) {
  return (
    <div
      data-deck-card
      className="sticky top-16 flex h-[calc(100svh-4rem)] items-center py-3 md:py-5"
      style={{ zIndex: index + 1 }}
    >
      <article
        className={`${CARD_CLASSES} transition-transform duration-700 ease-out motion-reduce:transition-none ${
          isActive ? "scale-100" : "scale-[0.96]"
        }`}
      >
        <p className="absolute left-6 top-6 font-mono text-xs font-medium tracking-[0.2em] text-muted-foreground/60 md:left-10 md:top-10 md:text-sm">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
        <h3 className="max-w-4xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
          {step.line}
        </h3>
        {step.action && <div className="relative mt-8">{step.action}</div>}
        <div
          style={{ opacity: isActive ? 0 : 0.18 }}
          className="pointer-events-none absolute inset-0 bg-foreground transition-opacity duration-700 ease-out motion-reduce:transition-none"
          aria-hidden="true"
        />
      </article>
    </div>
  )
}
