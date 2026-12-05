"use client"

import { ReactLenis } from "lenis/react"
import { useReducedMotion } from "motion/react"

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion()

  return (
    <ReactLenis
      root
      options={
        reduceMotion
          ? { smoothWheel: false, syncTouch: false }
          : {
              lerp: 0.085,
              wheelMultiplier: 1,
              touchMultiplier: 1,
              smoothWheel: true,
              syncTouch: false,
            }
      }
    >
      {children}
    </ReactLenis>
  )
}
