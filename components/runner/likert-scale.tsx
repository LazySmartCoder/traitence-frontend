"use client"

import { AnimatePresence, motion } from "motion/react"
import { cn } from "@/lib/utils"

export const LIKERT_LABELS = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"]
const SIZES = ["size-14 md:size-16", "size-11 md:size-12", "size-9 md:size-10", "size-11 md:size-12", "size-14 md:size-16"]

interface LikertScaleProps {
  value?: number
  onChange: (v: number) => void
  labelledBy?: string
  compact?: boolean
  labels?: string[]
  showAllLabels?: boolean
}

export function LikertScale({ value, onChange, labelledBy, compact, labels, showAllLabels }: LikertScaleProps) {
  const options = labels && labels.length === 5 ? labels : LIKERT_LABELS
  const left = options[0]
  const right = options[options.length - 1]
  return (
    <div className="flex w-full flex-col gap-4">
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        className={cn(
          showAllLabels
            ? "grid w-full grid-cols-5 items-start gap-1 md:gap-3"
            : cn("flex items-center justify-between", compact ? "gap-2" : "gap-3 md:gap-6"),
        )}
      >
        {options.map((label, i) => {
          const v = i + 1
          const selected = value === v
          const side = v < 3 ? "dis" : v > 3 ? "agree" : "mid"
          const button = (
            <motion.button
              key={v}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={label}
              onClick={() => onChange(v)}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.9 }}
              className={cn(
                "relative flex shrink-0 items-center justify-center rounded-full border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4",
                compact ? "size-10" : SIZES[i],
                side === "dis" && "border-foreground/60 hover:bg-foreground/5",
                side === "mid" && "border-muted-foreground/50 hover:bg-muted",
                side === "agree" && "border-primary hover:bg-primary/10",
              )}
            >
              <AnimatePresence>
                {selected && (
                  <>
                    <motion.span
                      layoutId={compact ? undefined : "likert-fill"}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 420, damping: 22 }}
                      className={cn(
                        "absolute inset-1 rounded-full",
                        side === "dis" && "bg-foreground",
                        side === "mid" && "bg-muted-foreground",
                        side === "agree" && "bg-primary",
                      )}
                    />
                    <motion.span
                      initial={{ scale: 1, opacity: 0.6 }}
                      animate={{ scale: 1.9, opacity: 0 }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className="absolute inset-0 rounded-full border-2 border-accent"
                    />
                  </>
                )}
              </AnimatePresence>
              <span
                className={cn(
                  "relative text-xs font-semibold tabular-nums transition-colors",
                  selected ? "text-background" : "text-muted-foreground/70",
                )}
                aria-hidden="true"
              >
                {v}
              </span>
            </motion.button>
          )
          return showAllLabels ? (
            <div key={v} className="flex flex-col items-center gap-2">
              {button}
              <span
                className={cn(
                  "text-pretty text-center text-[11px] leading-tight md:text-xs",
                  selected ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </div>
          ) : (
            button
          )
        })}
      </div>
      {showAllLabels ? (
        <span className="sr-only" aria-live="polite">
          {value ? `Selected: ${options[value - 1]}` : ""}
        </span>
      ) : (
        <div className="flex justify-between text-xs font-medium text-muted-foreground md:text-sm">
          <span>{left}</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={value ?? "none"}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-foreground"
              aria-live="polite"
            >
              {value ? options[value - 1] : ""}
            </motion.span>
          </AnimatePresence>
          <span>{right}</span>
        </div>
      )}
    </div>
  )
}
