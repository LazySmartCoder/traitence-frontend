"use client"

import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, X } from "lucide-react"
import { useEffect, useRef } from "react"

export function EndEarlyModal({
  open,
  answeredCount,
  total,
  submitting = false,
  onClose,
  onSaveAndExit,
  onProceed,
}: {
  open: boolean
  answeredCount: number
  total: number
  submitting?: boolean
  onClose: () => void
  onSaveAndExit: () => void
  onProceed: () => void
}) {
  const saveButtonRef = useRef<HTMLButtonElement>(null)
  const skipped = Math.max(0, total - answeredCount)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusTimer = setTimeout(() => saveButtonRef.current?.focus(), 40)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", onKey, true)
    return () => {
      clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey, true)
    }
  }, [open, submitting, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            onClick={() => { if (!submitting) onClose() }}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="end-early-title"
            aria-describedby="end-early-desc"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="relative flex w-full max-w-md flex-col gap-6 rounded-3xl border border-border bg-card p-6 shadow-2xl md:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-2">
                <h2 id="end-early-title" className="text-xl font-semibold tracking-tight md:text-2xl">End assessment early?</h2>
                <p id="end-early-desc" className="text-pretty text-sm leading-relaxed text-muted-foreground">
                  You&apos;ve answered {answeredCount} of {total} questions.
                  {skipped > 0
                    ? ` ${skipped} ${skipped === 1 ? "question will" : "questions will"} be marked as skipped in your report and won't add points.`
                    : " All questions are answered."}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                aria-label="Continue answering"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                ref={saveButtonRef}
                type="button"
                onClick={onSaveAndExit}
                disabled={submitting}
                className="group flex w-full flex-col items-start gap-1 rounded-2xl border border-border bg-background px-5 py-4 text-left transition-colors hover:border-foreground/40 disabled:opacity-50"
              >
                <span className="text-base font-semibold text-foreground">Save and exit</span>
                <span className="text-xs leading-relaxed text-muted-foreground">Keep your progress saved on this device and come back later. No report is created yet.</span>
              </button>

              <button
                type="button"
                onClick={onProceed}
                disabled={submitting}
                className="group flex w-full flex-col items-start gap-1 rounded-2xl bg-foreground px-5 py-4 text-left text-background transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <span className="flex w-full items-center justify-between gap-2 text-base font-semibold">
                  {submitting ? "Preparing report..." : "Proceed anyway"}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
                <span className="text-xs leading-relaxed text-background/70">Generate your report now from the answers you&apos;ve given so far.</span>
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}
