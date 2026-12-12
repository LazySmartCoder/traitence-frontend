"use client"

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useEffect, useRef, useState } from "react"

const MISSION_TEXT =
  "Our mission is to make scientifically informed assessments, made accessible to everyone — showcase your strengths on your résumé or LinkedIn."

export function Mission() {
  const ref = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(false)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["0%", "0%"] : ["-8%", "8%"])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "400px 0px", threshold: 0.05 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return

    v.muted = true
    v.defaultMuted = true
    v.setAttribute("muted", "")
    v.setAttribute("playsinline", "")
    v.setAttribute("webkit-playsinline", "")

    if (!active) {
      v.pause()
      return
    }

    const play = () => {
      const result = v.play()
      if (result) result.catch(() => {})
    }

    play()
    v.addEventListener("canplay", play)
    v.addEventListener("loadeddata", play)
    return () => {
      v.removeEventListener("canplay", play)
      v.removeEventListener("loadeddata", play)
    }
  }, [active])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return

    const tryPlay = () => {
      const result = v.play()
      if (result) result.catch(() => {})
    }

    const events = ["pointerdown", "touchstart", "click", "keydown"] as const
    events.forEach((event) => document.addEventListener(event, tryPlay, { once: true, passive: true }))
    return () => {
      events.forEach((event) => document.removeEventListener(event, tryPlay))
    }
  }, [])

  return (
    <section ref={ref} aria-label="Our mission" className="relative min-h-[100svh] overflow-hidden bg-neutral-900">
      <motion.div style={{ y }} className="absolute inset-0 -top-[8%] h-[116%] w-full" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-900 to-black" />
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onCanPlay={(event) => {
            const result = event.currentTarget.play()
            if (result) result.catch(() => {})
          }}
        >
          <source src="/assets/videos/homepage.mp4" type="video/mp4" />
        </video>
      </motion.div>

      <div aria-hidden="true" className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-5xl items-center justify-center px-6 py-16 text-center">
        <p className="text-balance text-2xl font-semibold leading-tight tracking-tight text-white md:text-4xl lg:text-5xl">
          {MISSION_TEXT}
        </p>
      </div>
    </section>
  )
}
