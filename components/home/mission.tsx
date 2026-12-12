"use client"

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useEffect, useRef, useState } from "react"

const MISSION_TEXT =
  "Our mission is to make scientifically informed assessments, made accessible to everyone - showcase your strengths on your r\u00e9sum\u00e9 or LinkedIn."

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
    v.playsInline = true
    v.setAttribute("muted", "")
    v.setAttribute("playsinline", "")
    v.setAttribute("webkit-playsinline", "")
    v.setAttribute("autoplay", "")

    if (!active) {
      v.pause()
      return
    }

    const play = () => {
      if (!v.paused) return
      const result = v.play()
      if (result) result.catch(() => {})
    }

    play()
    v.addEventListener("canplay", play)
    v.addEventListener("loadeddata", play)
    v.addEventListener("loadedmetadata", play)
    v.addEventListener("suspend", play)

    const retry = window.setInterval(play, 1200)
    return () => {
      window.clearInterval(retry)
      v.removeEventListener("canplay", play)
      v.removeEventListener("loadeddata", play)
      v.removeEventListener("loadedmetadata", play)
      v.removeEventListener("suspend", play)
    }
  }, [active])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return

    const tryPlay = () => {
      v.muted = true
      v.defaultMuted = true
      const result = v.play()
      if (result) result.catch(() => {})
    }

    const events = ["pointerdown", "touchstart", "touchend", "click", "keydown", "scroll"] as const
    events.forEach((event) => document.addEventListener(event, tryPlay, { passive: true }))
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
          className="absolute inset-0 h-full min-h-full w-full min-w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          controls={false}
          src="/assets/videos/homepage.mp4"
          onLoadedMetadata={(event) => {
            const v = event.currentTarget
            v.muted = true
            const result = v.play()
            if (result) result.catch(() => {})
          }}
          onCanPlay={(event) => {
            const v = event.currentTarget
            v.muted = true
            const result = v.play()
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
