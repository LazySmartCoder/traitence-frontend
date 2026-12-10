"use client"

import { motion, useScroll, useTransform } from "motion/react"
import { useRef } from "react"

const MISSION_TEXT =
  "Our mission is to make scientifically informed assessments, made accessible to everyone — showcase your strengths on your résumé or LinkedIn."

export function Mission() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"])
  const opacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.6, 1, 1, 0.6])

  return (
    <section ref={ref} aria-label="Our mission" className="relative h-[100svh] overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 -top-[12%] h-[124%] w-full">
        <video
          className="h-full w-full object-cover"
          src="/assets/videos/homepage.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      </motion.div>

      <div aria-hidden="true" className="absolute inset-0 bg-black/45" />

      <motion.div
        style={{ opacity }}
        className="relative z-10 mx-auto flex h-full max-w-5xl items-center justify-center px-6 text-center"
      >
        <p className="text-balance text-2xl font-semibold leading-tight tracking-tight text-white md:text-4xl lg:text-5xl">
          {MISSION_TEXT}
        </p>
      </motion.div>
    </section>
  )
}
