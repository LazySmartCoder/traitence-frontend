"use client"

import { motion } from "motion/react"

interface OpenInputProps {
  value?: string
  onChange: (v: string) => void
  onSubmit: () => void
  placeholder?: string
  labelledBy?: string
}

const MAX = 1200

export function OpenInput({ value = "", onChange, onSubmit, placeholder, labelledBy }: OpenInputProps) {
  const fill = Math.min(1, value.length / 280)
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="relative w-full overflow-hidden rounded-3xl border border-border bg-card focus-within:border-foreground/40"
    >
      <textarea
        aria-labelledby={labelledBy}
        value={value}
        maxLength={MAX}
        rows={5}
        autoFocus
        placeholder={placeholder ?? "Write freely — there are no wrong answers."}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            e.preventDefault()
            onSubmit()
          }
        }}
        className="block min-h-40 w-full resize-none bg-transparent p-5 text-base leading-relaxed outline-none placeholder:text-muted-foreground/70 md:text-lg"
      />
      <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground">
        <span>Optional · Ctrl/⌘ + Enter to continue</span>
        <span className="tabular-nums">
          {value.length}/{MAX}
        </span>
      </div>
      <motion.div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-0.5 bg-primary"
        animate={{ width: `${fill * 100}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      />
    </motion.div>
  )
}
