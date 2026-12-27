"use client"

import { motion, useScroll, useTransform } from "motion/react"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"

const ParticleField = dynamic(() => import("../particle-field").then((m) => m.ParticleField), { ssr: false })

export function Mission() {
  const ref = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLParagraphElement>(null)
  const [i, setI] = useState(0)

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const fieldScale = useTransform(scrollYProgress, [0, 1], [1, 1.18])
  const fieldOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -60])

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % 5), 3200)
    return () => clearInterval(t)
  }, [])

  return (
    <section ref={ref} aria-label="Our mission" className="relative min-h-[100svh] overflow-hidden bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        style={{ scale: fieldScale, opacity: fieldOpacity }}
        className="absolute inset-0"
        aria-hidden="true"
      >
        <ParticleField count={240} formation={i} anchorRef={textRef} />
      </motion.div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-5xl flex-col items-center justify-center gap-8 px-6 py-16 text-center">
        <motion.p
          ref={textRef}
          style={{ y: contentY }}
          className="text-balance text-2xl font-semibold leading-tight tracking-tight text-foreground md:text-4xl lg:text-5xl"
        >
          Our mission is to make scientifically informed assessments, made accessible to everyone - showcase your strengths on your{" "}
          <span className="text-primary">r&eacute;sum&eacute;</span> or <span className="text-primary">LinkedIn</span>.
        </motion.p>
      </div>
    </section>
  )
}
