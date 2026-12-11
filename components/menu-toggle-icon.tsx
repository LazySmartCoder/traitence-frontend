"use client"

import { motion, useReducedMotion } from "motion/react"

const spring = { type: "spring", stiffness: 520, damping: 34, mass: 0.7 } as const

export function MenuToggleIcon({ open }: { open: boolean }) {
  const reduce = useReducedMotion()
  const transition = reduce ? { duration: 0 } : spring

  return (
    <span aria-hidden="true" className="relative flex size-[22px] items-center justify-center">
      <motion.span
        className="absolute inset-x-0 top-[10px] mx-auto h-[2px] w-[18px] rounded-full bg-foreground transition-[width] group-hover:w-[14px]"
        initial={false}
        animate={{ y: open ? 0 : -7, rotate: open ? 45 : 0 }}
        transition={transition}
      />
      <motion.span
        className="absolute inset-x-0 top-[10px] mx-auto h-[2px] w-[18px] rounded-full bg-foreground transition-[width] group-hover:w-[14px]"
        initial={false}
        animate={{ y: 0, opacity: open ? 0 : 1, scaleX: open ? 0.4 : 1 }}
        transition={transition}
      />
      <motion.span
        className="absolute inset-x-0 top-[10px] mx-auto h-[2px] w-[18px] rounded-full bg-foreground transition-[width] group-hover:w-[14px]"
        initial={false}
        animate={{ y: open ? 0 : 7, rotate: open ? -45 : 0 }}
        transition={transition}
      />
    </span>
  )
}
