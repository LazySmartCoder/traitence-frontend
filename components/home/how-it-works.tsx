"use client"

import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { LikertScale } from "../runner/likert-scale"
import { MorphBlob } from "../morph-blob"

const STEPS = [
  { title: "One question at a time", body: "Puzzles, scales, scenarios and reflections — each on its own calm screen, with keyboard shortcuts." },
  { title: "Autosaved as you go", body: "Close the tab mid-way. Your answers stay on this device so you can pick up exactly where you left off." },
  { title: "A report that explains", body: "Radar maps, dimension scores, plain-language interpretation and one experiment to try for each trait." },
]

const READS = [
  "You prefer the familiar — a grounded, practical lens.",
  "You lean practical, with openness when ideas earn it.",
  "You sit in the middle: curious, but selective.",
  "You lean toward Openness — novelty energises you.",
  "Strong Openness — you seek out the unfamiliar.",
]

export function HowItWorks() {
  const [v, setV] = useState<number | undefined>(undefined)
  return (
    <section id="how" className="mx-auto grid max-w-6xl scroll-mt-20 gap-10 px-5 py-16 md:py-24 lg:grid-cols-2" aria-labelledby="how-title">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-primary">How it works</p>
          <h2 id="how-title" className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            Designed to feel like a conversation, not a form.
          </h2>
        </div>
        <ol className="flex flex-col gap-6">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-4"
            >
              <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-card p-6 md:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 size-72 opacity-60">
          <MorphBlob seed={(v ?? 0) + 9} breathe={false} className="size-full" />
        </div>
        <div className="relative flex flex-col gap-8">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-semibold">Try one</span>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">Scale</span>
          </div>
          <p id="demo-q" className="text-balance text-2xl font-semibold leading-tight tracking-tight md:text-3xl">
            I enjoy exploring ideas that are unfamiliar to me.
          </p>
          <LikertScale value={v} onChange={setV} labelledBy="demo-q" />
          <div className="min-h-14" aria-live="polite">
            <AnimatePresence mode="wait">
              {v && (
                <motion.p
                  key={v}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="rounded-2xl bg-background p-4 text-sm leading-relaxed"
                >
                  <span className="font-medium">Early read: </span>
                  {READS[v - 1]}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
