"use client"

import { motion } from "motion/react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface OptionListProps {
  options: string[]
  value?: number
  onChange: (v: number) => void
  labelledBy?: string
  groupId: string
}

const LETTERS = ["A", "B", "C", "D", "E", "F"]

export function OptionList({ options, value, onChange, labelledBy, groupId }: OptionListProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid w-full gap-3 sm:grid-cols-2">
      {options.map((opt, i) => {
        const selected = value === i
        return (
          <motion.button
            key={opt}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(i)}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.06, type: "spring", stiffness: 260, damping: 24 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "group relative flex min-h-16 items-center gap-4 overflow-hidden rounded-2xl border bg-card p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
              selected ? "border-foreground" : "border-border hover:border-foreground/30",
            )}
          >
            {selected && (
              <motion.span
                layoutId={`opt-bg-${groupId}`}
                className="absolute inset-0 bg-foreground"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span
              className={cn(
                "relative flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                selected ? "bg-accent text-accent-foreground" : "bg-background text-muted-foreground group-hover:bg-muted",
              )}
              aria-hidden="true"
            >
              {selected ? <Check className="size-4" /> : LETTERS[i]}
            </span>
            <span
              className={cn(
                "relative text-pretty text-base leading-snug transition-colors",
                selected ? "text-background" : "text-foreground",
              )}
            >
              {opt}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
