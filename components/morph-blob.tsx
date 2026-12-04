"use client"

import { motion, useReducedMotion } from "motion/react"
import { useMemo } from "react"
import { blobPath } from "@/lib/blob"
import { cn } from "@/lib/utils"

interface MorphBlobProps {
  seed: number
  className?: string
  /** Continuously breathe between this seed and a neighbour */
  breathe?: boolean
  duration?: number
  fill?: string
  stroke?: string
}

export function MorphBlob({ seed, className, breathe = true, duration = 6, fill = "var(--accent)", stroke }: MorphBlobProps) {
  const reduce = useReducedMotion()
  const a = useMemo(() => blobPath(seed), [seed])
  const b = useMemo(() => blobPath(seed + 101), [seed])
  const c = useMemo(() => blobPath(seed + 211), [seed])

  return (
    <svg viewBox="0 0 240 240" className={cn("pointer-events-none", className)} aria-hidden="true">
      <motion.path
        initial={false}
        animate={breathe && !reduce ? { d: [a, b, c, a] } : { d: a }}
        transition={
          breathe && !reduce
            ? { duration, repeat: Infinity, ease: "easeInOut" }
            : { type: "spring", stiffness: 60, damping: 14 }
        }
        fill={fill}
        stroke={stroke}
        strokeWidth={stroke ? 1 : 0}
      />
    </svg>
  )
}
