"use client"

import { motion, useScroll, useTransform } from "motion/react"
import { useRef } from "react"

const STEPS = [
  {
    id: "mission",
    line: "Self-discovery, made accessible to everyone.",
  },
  {
    id: "share",
    line: "Your strengths, postable on LinkedIn and your r\u00e9sum\u00e9.",
  },
  {
    id: "assessments",
    line: "20+ assessments. Five lenses into who you are.",
  },
  {
    id: "fresh",
    line: "Every time you take it, the questions change.",
  },
  {
    id: "ai",
    line: "TraitenceAI helps you understand what your results mean.",
  },
  {
    id: "trust",
    line: "Designed with clinical experts. Built for clarity.",
  },
  {
    id: "ready",
    line: "Click \u201cDecode\u201d at the top.",
  },
] as const

export function Pipeline() {
  return (
    <section aria-label="Why Traitence" className="relative bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 md:px-8 md:pb-12 md:pt-12">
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
  step: (typeof STEPS)[number]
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
          {step.id === "ready" ? (
            <>
              Click &ldquo;<span className="text-primary">Decode</span>&rdquo; at the top.
            </>
          ) : (
            step.line
          )}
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
