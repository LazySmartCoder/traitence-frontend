"use client"

import { motion, useReducedMotion } from "motion/react"
import { Brain, Compass, Fingerprint, Flame, HeartHandshake, Sparkles, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { useId } from "react"

export interface LensCoverageItem {
  id: string
  label: string
  done: number
  total: number
  score: number
}

const ICONS: Record<string, LucideIcon> = {
  intelligence: Brain,
  personality: Fingerprint,
  psychology: HeartHandshake,
  behaviour: Compass,
  "mental-strength": Flame,
}

function CoverageRing({ value }: { value: number }) {
  const reduce = useReducedMotion()
  const gradientId = useId().replace(/:/g, "")
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="relative mx-auto grid size-36 place-items-center">
      <svg viewBox="0 0 120 120" className="size-36 -rotate-90" role="img" aria-label={`${value}% of lenses explored`}>
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--primary)" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--secondary)" strokeWidth="10" />
        <motion.circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduce ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{value}%</span>
        <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">explored</span>
      </div>
    </div>
  )
}

export function LensCoverage({ items }: { items: LensCoverageItem[] }) {
  const reduce = useReducedMotion()
  const total = items.reduce((sum, item) => sum + item.total, 0)
  const done = items.reduce((sum, item) => sum + item.done, 0)
  const overall = total ? Math.round((done / total) * 100) : 0

  return (
    <div className="flex h-full flex-col rounded-3xl bg-card p-6 lg:col-span-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Lens coverage</h2>
          <p className="mt-1 text-sm text-muted-foreground">How much of each lens you&apos;ve explored.</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium tabular-nums text-secondary-foreground">
          {done} of {total} lenses
        </span>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <CoverageRing value={overall} />

        <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {items.map((item, index) => {
            const Icon = ICONS[item.id] ?? Sparkles
            return (
              <li key={item.id}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2 font-medium">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                      <Icon className="size-3.5" strokeWidth={1.8} />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {item.done}/{item.total} · {item.score}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                  <motion.div
                    initial={reduce ? false : { width: 0 }}
                    whileInView={{ width: `${item.score}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.08 + index * 0.06, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <p className="sr-only">
        Overall lens coverage {overall} percent, {done} of {total} assessments completed.
      </p>
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <span>Coverage updates as you complete more assessments.</span>
          <Link href="/#explore" className="font-medium text-primary underline-offset-4 hover:underline">
            Explore lenses
          </Link>
        </div>
      </div>
    </div>
  )
}
