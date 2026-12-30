"use client"

import { motion, useReducedMotion } from "motion/react"

function CoffeeCup({ index }: { index: number }) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14, scale: 0.75 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 15, delay: index * 0.2 }}
      className="relative flex flex-col items-center"
    >
      <div className="flex h-5 items-end justify-center gap-1" aria-hidden="true">
        {[0, 1, 2].map((wisp) => (
          <motion.span
            key={wisp}
            className="block h-3.5 w-0.5 rounded-full bg-foreground/40"
            animate={reduce ? undefined : { y: [3, -6], opacity: [0, 0.7, 0] }}
            transition={{
              duration: 2.1,
              repeat: Infinity,
              ease: "easeInOut",
              delay: wisp * 0.35 + index * 0.25,
            }}
          />
        ))}
      </div>
      <motion.svg
        width="34"
        height="30"
        viewBox="0 0 34 30"
        fill="none"
        aria-hidden="true"
        className="text-foreground"
        animate={reduce ? undefined : { y: [0, -2, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: index * 0.4 }}
      >
        <path
          d="M4 10h20v10a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7V10Z"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M24 12h3a3.5 3.5 0 0 1 0 7h-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M2 28h24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.45" />
      </motion.svg>
    </motion.div>
  )
}

export function CoffeePriceComparison({ cups }: { cups: 1 | 2 }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/80 px-4 py-3">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Coffee equivalent</p>
        <p className="mt-0.5 text-base font-semibold text-foreground">
          {cups === 1 ? "Just 1 cup of coffee" : "Just 2 cups of coffee"}
        </p>
      </div>
      <div className="flex shrink-0 items-end gap-1.5" aria-hidden="true">
        {Array.from({ length: cups }, (_, index) => (
          <CoffeeCup key={index} index={index} />
        ))}
      </div>
    </div>
  )
}
