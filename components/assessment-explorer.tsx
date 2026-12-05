"use client"

import { AnimatePresence, LayoutGroup, motion } from "motion/react"
import { useState } from "react"
import { assessments, categories, type CategoryId } from "@/lib/assessments"
import { useAllRecords } from "@/lib/store"
import { cn } from "@/lib/utils"
import { AssessmentCard } from "./assessment-card"

const SLUGS = assessments.map((a) => a.slug)

export function AssessmentExplorer({ initial = "all" }: { initial?: CategoryId | "all" }) {
  const [active, setActive] = useState<CategoryId | "all">(initial)
  const records = useAllRecords(SLUGS)
  const list = active === "all" ? assessments : assessments.filter((a) => a.category === active)
  const tabs = [{ id: "all" as const, label: "All 20" }, ...categories]

  return (
    <div className="flex flex-col gap-8">
      <LayoutGroup>
        <div role="tablist" aria-label="Filter by category" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active === t.id}
              onMouseEnter={() => setActive(t.id)}
              onFocus={() => setActive(t.id)}
              onClick={() => setActive(t.id)}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                active === t.id ? "text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active === t.id && (
                <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
              )}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>
      <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((a) => (
            <AssessmentCard key={a.slug} assessment={a} record={records[a.slug]} />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
