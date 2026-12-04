"use client"

import { AnimatePresence, motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ParticleField } from "../particle-field"

const WORDS = ["think", "feel", "decide", "connect", "grow"]

export function Hero() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2400)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pb-10 pt-8 lg:grid-cols-2 lg:gap-10 lg:pb-20 lg:pt-16">
      <div className="order-2 flex flex-col gap-7 lg:order-1">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground"
        >
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          20 free assessments · No sign-up
        </motion.p>
        <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
          <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="block">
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
                className="absolute left-0 flex items-baseline"
              >
                {WORDS[i]}
                <span className="ml-1 inline-block size-3 rounded-full bg-accent md:size-4" aria-hidden="true" />
              </motion.span>
            </AnimatePresence>
            <span className="sr-only">think, feel, decide, connect and grow</span>
          </span>
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground"
        >
          Research-informed assessments across intelligence, personality, psychology, behaviour and mental strength — each
          ending in a detailed, personal report you can act on.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="flex flex-wrap gap-3">
          <Link
            href="/assessments/big-five"
            className="group flex items-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5"
          >
            Start with Core Personality
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <Link href="/assessments" className="rounded-full border border-border bg-card px-6 py-3.5 font-medium transition-colors hover:border-foreground/40">
            Browse all 20
          </Link>
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative order-1 mx-auto aspect-square w-full max-w-md lg:order-2 lg:max-w-none"
      >
        <ParticleField />
      </motion.div>
    </section>
  )
}
