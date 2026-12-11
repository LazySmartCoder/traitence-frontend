"use client"

import Image from "next/image"
import { motion, useReducedMotion } from "motion/react"

export function AiSplash() {
  const reduce = useReducedMotion()

  return (
    <motion.div
      key="splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5, ease: "easeInOut" } }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#F1F6EF]"
    >
      <motion.div
        initial={reduce ? false : { scale: 0.35, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 16, mass: 0.9 }
        }
        className="relative flex size-48 items-center justify-center"
      >
        <Image
          src="/assets/Logo/TraitenceAI.png"
          alt="TraitenceAI"
          width={192}
          height={192}
          priority
          className="size-full object-contain"
        />
      </motion.div>
    </motion.div>
  )
}
