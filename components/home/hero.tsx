"use client"

import { useEffect, useRef, useState } from "react"

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [hasFrame, setHasFrame] = useState(false)
  const [failed, setFailed] = useState(false)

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
    <section
      data-home-hero
      className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-neutral-900 px-5 pb-40 pt-10 md:pb-44 md:pt-12"
    >
      <div className="absolute inset-0 -z-10" aria-hidden="true">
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
      </div>

      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/45" />

      <div className="mt-6 flex max-w-3xl flex-col items-center gap-6 text-center md:mt-12 md:gap-7">
        <h1 className="text-balance pb-16 pt-32 text-[3.25rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl md:py-10 md:text-7xl lg:text-8xl">
          Questions You&apos;ve Never Dared to Ask <span className="text-accent">Yourself</span>
        </h1>
      </div>
    </section>
  )
}
