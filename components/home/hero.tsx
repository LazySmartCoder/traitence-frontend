"use client"

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"

const ParticleField = dynamic(() => import("../particle-field").then((m) => m.ParticleField), { ssr: false })

const WORDS = ["think", "feel", "decide", "connect", "grow"]

export function Hero() {
  const [i, setI] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] })
  const fieldScale = useTransform(scrollYProgress, [0, 1], [1, 1.18])
  const fieldOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -60])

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
        <ParticleField count={240} formation={i} anchorRef={titleRef} />
      </motion.div>

      <motion.div style={{ y: contentY }} className="flex max-w-3xl flex-col items-center gap-6 text-center md:gap-7">
        <h1
          ref={titleRef}
          className="text-balance pb-16 pt-32 text-[3.25rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl md:py-10 md:text-7xl lg:text-8xl"
        >
          <span className="sr-only">Traitence self-discovery: </span>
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
      </motion.div>
    </section>
  )
}
