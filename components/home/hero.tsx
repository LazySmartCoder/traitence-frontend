"use client"

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ParticleField } from "../particle-field"

const WORDS = ["think", "feel", "decide", "connect", "grow"]

export function Hero() {
  const [i, setI] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] })
  const fieldScale = useTransform(scrollYProgress, [0, 1], [1, 1.18])
  const fieldOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const revealOpacity = useTransform(scrollYProgress, [0.06, 0.3], [0, 1])
  const revealY = useTransform(scrollYProgress, [0.06, 0.3], [28, 0])

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % WORDS.length), 3200)
    return () => clearInterval(t)
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden px-5 pb-40 pt-10 md:pb-44 md:pt-12"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        style={{ scale: fieldScale, opacity: fieldOpacity }}
        className="absolute inset-0 -z-10"
      >
        <ParticleField count={340} formation={i} anchorRef={titleRef} />
      </motion.div>

      <motion.div style={{ y: contentY }} className="flex max-w-3xl flex-col items-center gap-6 text-center md:gap-7">
        <h1
          ref={titleRef}
          className="text-balance pb-16 pt-32 text-[3.25rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl md:py-10 md:text-7xl lg:text-8xl"
        >
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="block"
          >
            Understand how you
          </motion.span>
          <span className="relative block h-[1.1em] overflow-hidden text-primary">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={WORDS[i]}
                initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }}
                transition={{ type: "spring", stiffness: 200, damping: 22 }}
                className="absolute inset-x-0 flex items-baseline justify-center"
              >
                {WORDS[i]}
                <span className="ml-1 inline-block size-3 rounded-full bg-accent md:size-4" aria-hidden="true" />
              </motion.span>
            </AnimatePresence>
            <span className="sr-only">think, feel, decide, connect and grow</span>
          </span>
        </h1>

        <motion.p
          style={{ opacity: revealOpacity, y: revealY }}
          className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg"
        >
          Research-informed assessments across intelligence, personality, psychology, behaviour and mental strength — each
          ending in a detailed, personal report you can act on.
        </motion.p>

        <motion.div
          style={{ opacity: revealOpacity, y: revealY }}
          className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center"
        >
          <Link
            href="/assessments/big-five"
            className="group flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5"
          >
            Start with the Big Five
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <Link
            href="/assessments"
            className="flex items-center justify-center rounded-full border border-border bg-card/80 px-6 py-3.5 font-medium backdrop-blur transition-colors hover:border-foreground/40"
          >
            Browse all 20
          </Link>
        </motion.div>
      </motion.div>
    </section>
  )
}
