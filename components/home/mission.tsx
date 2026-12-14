"use client"

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

const MISSION_TEXT =
  "Our mission is to make scientifically informed assessments, made accessible to everyone - showcase your strengths on your r\u00e9sum\u00e9 or LinkedIn."

export function Mission() {
  const ref = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [hasFrame, setHasFrame] = useState(false)
  const [failed, setFailed] = useState(false)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["0%", "0%"] : ["-8%", "8%"])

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

    const showFrame = () => {
      if (v.readyState >= 2 || !v.paused) setHasFrame(true)
    }

    const play = async () => {
      try {
        v.muted = true
        v.defaultMuted = true
        if (v.paused) await v.play()
        showFrame()
      } catch {
        // Autoplay can be blocked by device/browser settings (Low Power/Data Saver).
      }
    }

    const nudge = () => {
      void play()
    }

    nudge()

    v.addEventListener("loadedmetadata", nudge)
    v.addEventListener("loadeddata", showFrame)
    v.addEventListener("loadeddata", nudge)
    v.addEventListener("canplay", showFrame)
    v.addEventListener("canplay", nudge)
    v.addEventListener("playing", showFrame)
    v.addEventListener("timeupdate", showFrame)
    v.addEventListener("error", () => setFailed(true))

    const events = ["pointerdown", "touchstart", "touchend", "click", "scroll"] as const
    events.forEach((event) => window.addEventListener(event, nudge, { passive: true }))
    const onVisible = () => {
      if (document.visibilityState === "visible") nudge()
    }
    document.addEventListener("visibilitychange", onVisible)
    const retry = window.setInterval(nudge, 1200)

    return () => {
      window.clearInterval(retry)
      v.removeEventListener("loadedmetadata", nudge)
      v.removeEventListener("loadeddata", showFrame)
      v.removeEventListener("loadeddata", nudge)
      v.removeEventListener("canplay", showFrame)
      v.removeEventListener("canplay", nudge)
      v.removeEventListener("playing", showFrame)
      v.removeEventListener("timeupdate", showFrame)
      events.forEach((event) => window.removeEventListener(event, nudge))
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])

  return (
    <section ref={ref} aria-label="Our mission" className="relative min-h-[100svh] overflow-hidden bg-neutral-900">
      <motion.div style={{ y }} className="absolute inset-0 -top-[8%] h-[116%] w-full" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#5a6a5d_0%,_#243029_42%,_#121816_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(188,232,163,0.16),transparent_45%,rgba(10,14,12,0.18))]" />
        {!failed && (
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full min-h-full w-full min-w-full object-cover transition-opacity duration-700 ${hasFrame ? "opacity-100" : "opacity-0"}`}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            controls={false}
          >
            <source src="/assets/Videos/homepage.mp4" type="video/mp4" />
          </video>
        )}
      </motion.div>

      <div aria-hidden="true" className="absolute inset-0 bg-black/45" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-5xl flex-col items-center justify-center gap-8 px-6 py-16 text-center">
        <p className="text-balance text-2xl font-semibold leading-tight tracking-tight text-white md:text-4xl lg:text-5xl">
          {MISSION_TEXT}
        </p>
        <Link
          href="/assessments"
          className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-semibold text-neutral-900 transition-colors hover:bg-white/90"
        >
          Decode Yourself
        </Link>
      </div>
    </section>
  )
}
