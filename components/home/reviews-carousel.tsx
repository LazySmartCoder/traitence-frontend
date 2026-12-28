"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { MORE_REVIEWS, Portrait, REVIEWS, Stars, type Review } from "./testimonials"

const ALL_REVIEWS: Review[] = [...REVIEWS, ...MORE_REVIEWS]

export function ReviewsCarousel() {
  const scroller = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)
  const [active, setActive] = useState(0)

  const updateControls = useCallback(() => {
    const el = scroller.current
    if (!el) return
    const card = el.querySelector<HTMLElement>("[data-review-card]")
    const gap = parseFloat(getComputedStyle(el).columnGap) || 16
    const step = card ? card.getBoundingClientRect().width + gap : el.clientWidth * 0.8
    setCanPrev(el.scrollLeft > 2)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2)
    setActive(Math.min(ALL_REVIEWS.length - 1, Math.max(0, Math.round(el.scrollLeft / step))))
  }, [])

  useEffect(() => {
    updateControls()
    window.addEventListener("resize", updateControls)
    return () => window.removeEventListener("resize", updateControls)
  }, [updateControls])

  function scroll(direction: -1 | 1) {
    const el = scroller.current
    if (!el) return
    const card = el.querySelector<HTMLElement>("[data-review-card]")
    const gap = parseFloat(getComputedStyle(el).columnGap) || 16
    const step = card ? card.getBoundingClientRect().width + gap : el.clientWidth * 0.8
    el.scrollBy({ left: direction * step, behavior: reduce ? "auto" : "smooth" })
  }

  return (
    <section
      id="reviews-carousel"
      aria-labelledby="reviews-carousel-title"
      className="relative isolate overflow-hidden border-t border-border/60 bg-secondary/25 py-12 sm:py-16 md:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-24 size-72 rounded-full bg-accent/25 blur-3xl" />
        <div className="absolute -right-20 bottom-10 size-80 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 px-5 md:flex-row md:items-end md:justify-between md:gap-8">
          <div className="max-w-2xl">
            <h2 id="reviews-carousel-title" className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
              What professionals think about us?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base md:mx-0">
              Students and working professionals on how Traitence helped them understand their thinking, personality and
              strengths - and share their results with confidence.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 md:justify-end md:gap-2">
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground md:hidden">
              Swipe to explore
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scroll(-1)}
                disabled={!canPrev}
                aria-label="Previous reviews"
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-card text-foreground shadow-sm transition-colors hover:border-primary/30 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => scroll(1)}
                disabled={!canNext}
                aria-label="Next reviews"
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-card text-foreground shadow-sm transition-colors hover:border-primary/30 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scroller}
          onScroll={updateControls}
          aria-label="Reviews, horizontally scrollable"
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-pl-5 px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-10 sm:gap-5 md:mt-14 md:gap-6"
        >
          {ALL_REVIEWS.map((review, i) => (
            <motion.article
              key={review.name}
              data-review-card
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="w-[min(78vw,22rem)] shrink-0 snap-start rounded-[2rem] border border-border/70 bg-card p-2.5 shadow-[0_24px_70px_-24px_rgba(20,24,21,0.28)] sm:w-[22rem]"
            >
              <Portrait review={review} index={i} compact />

              <figure className="flex flex-col px-2.5 pb-3 pt-4 sm:px-3 sm:pb-4 sm:pt-5">
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Stars value={review.rating} className="[&_svg]:size-3.5 sm:[&_svg]:size-4" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:text-xs sm:tracking-[0.16em]">
                    {review.rating}.0 rating
                  </span>
                </div>

                <blockquote className="mt-3 line-clamp-5 text-pretty text-base font-medium leading-[1.4] tracking-tight text-foreground sm:mt-4 sm:line-clamp-6 sm:text-lg">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>

                <figcaption className="mt-4 flex items-center gap-3 sm:mt-5">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-white ring-1 ring-black/5"
                    style={{
                      backgroundImage: `linear-gradient(150deg, ${review.base} 0%, ${review.deep} 100%)`,
                    }}
                    aria-hidden="true"
                  >
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-semibold">
                      <span className="truncate">{review.name}</span>
                      <BadgeCheck aria-hidden="true" className="size-4 shrink-0 text-primary" />
                    </p>
                    <p className="truncate text-sm text-muted-foreground">{review.role}</p>
                  </div>
                </figcaption>

                <ul className="mt-4 flex flex-wrap gap-2">
                  {review.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </figure>
            </motion.article>
          ))}

          <Link
            href="/reviews"
            className="group ml-2 inline-flex shrink-0 snap-start items-center gap-2 self-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5 sm:ml-4"
          >
            See all reviews
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="mt-5 flex items-center justify-center gap-1.5 px-5 sm:hidden" aria-hidden="true">
          {ALL_REVIEWS.map((review, i) => (
            <span
              key={review.name}
              className={cn("h-1.5 rounded-full transition-all duration-300", i === active ? "w-5 bg-primary" : "w-1.5 bg-border")}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
