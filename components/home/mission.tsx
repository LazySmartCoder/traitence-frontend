"use client"

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useEffect, useRef, useState } from "react"

const MISSION_TEXT =
  "Our mission is to make scientifically informed assessments, made accessible to everyone — showcase your strengths on your résumé or LinkedIn."

const POSTER =
  "https://images.unsplash.com/photo-1728218948405-d749e7d1851e?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"

export function Mission() {
  const ref = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["0%", "0%"] : ["-8%", "8%"])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setActive(true)
          setReady(true)
        } else {
          setActive(false)
        }
      },
      { rootMargin: "300px 0px", threshold: 0.1 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = true
    v.defaultMuted = true
    if (active) {
      const p = v.play()
      if (p) p.catch(() => {})
    } else {
      v.pause()
    }
  }, [active, ready])

  return (
    <section ref={ref} aria-label="Our mission" className="relative min-h-[100svh] overflow-hidden bg-neutral-900">
      <motion.div style={{ y }} className="absolute inset-0 -top-[8%] h-[116%] w-full" aria-hidden="true">
        <img src={POSTER} alt="" className="absolute inset-0 h-full w-full object-cover" loading="eager" decoding="async" />
        {ready && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={POSTER}
            disablePictureInPicture
          >
            <source src="/assets/videos/homepage.mp4" type="video/mp4" />
          </video>
        )}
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
