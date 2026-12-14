"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { AlertCircle, ArrowUpRight, BadgeCheck, Quote, Sparkles, Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"

type Review = {
  name: string
  role: string
  quote: string
  initials: string
  rating: number
  tags: string[]
  base: string
  deep: string
  glow: string
  seed: number
}

const REVIEWS: Review[] = [
  {
    name: "Lakshmi Prasanna",
    role: "Student · Presidency College",
    quote:
      "I never thought an IQ test could be this interesting. Traitence helped me understand my thinking ability and gave me a certificate which I proudly shared on LinkedIn. It feels good to show my skills to others.",
    initials: "LP",
    rating: 5,
    tags: ["IQ assessment", "Certificate"],
    base: "#244b37",
    deep: "#0f2419",
    glow: "#bce8a3",
    seed: 31,
  },
  {
    name: "Harsh Gupta",
    role: "Student · Manipal University Jaipur (MUJ)",
    quote:
      "TraitenceAI was really helpful for me. I understood where I am good and where I need to improve. Earlier I was not knowing much about my own personality. The reports made it very easy.",
    initials: "HG",
    rating: 5,
    tags: ["TraitenceAI", "Self-discovery"],
    base: "#6b4630",
    deep: "#2f1c12",
    glow: "#f3c79a",
    seed: 53,
  },
  {
    name: "Anirban Bhattacharya",
    role: "Student · Presidency University",
    quote:
      "I used the IQ assessment to understand my cognitive skills. The certificate is a nice way to showcase my abilities. I also posted it on LinkedIn. It is a good platform for students who want to explore themselves.",
    initials: "AB",
    rating: 5,
    tags: ["Cognitive skills", "LinkedIn certificate"],
    base: "#2f4858",
    deep: "#152630",
    glow: "#a9d3e4",
    seed: 67,
  },
  {
    name: "Nisarg Delvadiya",
    role: "Student · Manipal University Jaipur (MUJ)",
    quote:
      "I liked how Traitence explains our strengths and weaknesses. It is not just giving some random scores. The reports actually help us think about our habits and how we can improve ourselves.",
    initials: "ND",
    rating: 5,
    tags: ["Personality report", "Personal growth"],
    base: "#4a3352",
    deep: "#241829",
    glow: "#e7bdeb",
    seed: 89,
  },
]

const MORE_REVIEWS: Review[] = [
  {
    name: "Khush",
    role: "Student · AIIMS",
    quote:
      "As a medical student, I always focus on academics, but Traitence made me think about other things also. The IQ assessment was interesting and the report helped me understand my thinking style. A different experience from normal online tests.",
    initials: "KH",
    rating: 5,
    tags: ["IQ assessment", "Self-awareness"],
    base: "#3a4a2f",
    deep: "#1a2414",
    glow: "#d8e8b0",
    seed: 103,
  },
  {
    name: "Aman Kumar Gupta",
    role: "Student · Bengaluru City University",
    quote:
      "I was looking for something that can help me understand my skills better. Traitence was a good experience. I liked the detailed reports and the IQ certificate. It can be useful for students to showcase their cognitive assessment results professionally.",
    initials: "AG",
    rating: 5,
    tags: ["Student development", "IQ certificate"],
    base: "#25414a",
    deep: "#102227",
    glow: "#a8d8de",
    seed: 173,
  },
]

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={cn("size-4", i < value ? "fill-primary text-primary" : "fill-transparent text-border")}
        />
      ))}
    </span>
  )
}

function Portrait({ review, index }: { review: Review; index: number }) {
  return (
    <div className="group relative mx-auto w-full max-w-[22rem]">
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2rem] border border-border/70 bg-card"
      />
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_36px_90px_-46px_rgba(20,24,21,0.7)] ring-1 ring-black/5 transition-transform duration-500 ease-out group-hover:-translate-y-1"
        style={{
          backgroundImage: `radial-gradient(120% 100% at 20% 12%, ${review.glow}55 0%, transparent 46%), linear-gradient(160deg, ${review.base} 0%, ${review.deep} 100%)`,
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.14] mix-blend-overlay"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        <MorphBlob
          seed={review.seed}
          breathe={false}
          fill={review.glow}
          className="absolute -right-14 -top-14 size-56 opacity-30"
        />
        <Quote aria-hidden="true" className="absolute left-6 top-6 size-9 text-white/25" />

        <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
          <BadgeCheck aria-hidden="true" className="size-3.5" />
          Verified
        </span>

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="select-none text-[6.5rem] font-semibold leading-none tracking-tighter text-white/85 transition-transform duration-700 ease-out group-hover:scale-[1.03] md:text-[7.5rem]">
            {review.initials}
          </span>
        </div>

        <div className="absolute inset-x-5 bottom-5 flex items-center justify-between rounded-2xl border border-white/15 bg-black/25 px-4 py-3 backdrop-blur-md">
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/70">
            Review {String(index + 1).padStart(2, "0")}
          </span>
          <Stars value={review.rating} className="[&_svg]:size-3.5 [&_svg]:fill-white [&_svg]:text-white" />
        </div>
      </div>
    </div>
  )
}

function ReviewsSection({
  reviews,
  footer,
  headingAs: Heading = "h2",
  showAggregate = true,
}: {
  reviews: Review[]
  footer?: ReactNode
  headingAs?: "h1" | "h2"
  showAggregate?: boolean
}) {
  const reduce = useReducedMotion()

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="relative isolate overflow-hidden border-t border-border/60 bg-secondary/25 py-16 md:py-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-24 size-72 rounded-full bg-accent/25 blur-3xl" />
        <div className="absolute -right-20 bottom-10 size-80 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-5">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 text-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground backdrop-blur">
              <Sparkles aria-hidden="true" className="size-3.5 text-primary" />
              In their words
            </span>
            <Heading id="reviews-title" className="mt-4 text-balance text-4xl font-semibold tracking-tight md:text-5xl">
              What professionals think about us?
            </Heading>
            <p className="mx-auto mt-4 max-w-xl text-pretty leading-relaxed text-muted-foreground">
              Students and working professionals on how Traitence helped them understand their thinking, personality and
              strengths — and share their results with confidence.
            </p>
          </div>

          {/* Temporarily hidden on the reviews page.
          {showAggregate && (
            <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-border/70 bg-card/70 px-5 py-4 shadow-sm backdrop-blur">
              <span className="text-4xl font-semibold tracking-tight">4.9</span>
              <div className="flex flex-col items-start gap-1">
                <Stars value={5} />
                <p className="text-xs text-muted-foreground">from 1,200+ professional reviews</p>
              </div>
            </div>
          )} */}
        </div>

        <div id="reviews-list" className="mt-14 flex flex-col gap-16 md:mt-20 md:gap-24">
          {reviews.map((review, i) => {
            const reverse = i % 2 === 1
            return (
              <motion.article
                key={review.name}
                initial={reduce ? false : { opacity: 0, y: 32 }}
                whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-20"
              >
                <div className={cn(reverse && "lg:order-2")}>
                  <Portrait review={review} index={i} />
                </div>

                <figure className={cn("flex flex-col", reverse && "lg:order-1")}>
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Stars value={review.rating} />
                    <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                      {review.rating}.0 rating
                    </span>
                  </div>

                  <blockquote className="mt-6 text-pretty text-2xl font-medium leading-[1.35] tracking-tight text-foreground md:text-[1.7rem]">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>

                  <figcaption className="mt-7 flex items-center gap-4">
                    <span
                      className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold text-white ring-1 ring-black/5"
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

                  <ul className="mt-6 flex flex-wrap gap-2">
                    {review.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-border/70 bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </figure>
              </motion.article>
            )
          })}
        </div>

        {footer}
      </div>
    </section>
  )
}

export function Testimonials() {
  return (
    <ReviewsSection
      reviews={REVIEWS}
      showAggregate={false}
      footer={
        <div className="mt-16 flex flex-col items-center gap-3 md:mt-20">
          <Link
            href="/reviews"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
          >
            See more reviews
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
          <p className="text-xs text-muted-foreground">Shared by students and working professionals.</p>
        </div>
      }
    />
  )
}

function LoadMoreReviews() {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle")
  const timer = useRef<number | undefined>(undefined)
  const reduce = useReducedMotion()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function load() {
    if (state === "loading") return
    setState("loading")
    timer.current = window.setTimeout(() => setState("error"), 5000)
  }

  return (
    <div className="mt-16 flex flex-col items-center gap-3 md:mt-20">
      <button
        type="button"
        onClick={load}
        disabled={state === "loading"}
        className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-border/70 bg-card px-6 py-3 text-sm font-medium shadow-sm transition-colors hover:border-primary/30 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-70"
      >
        {state === "loading" ? "Loading reviews…" : state === "error" ? "Try again" : "Load more reviews"}
        {state === "error" && <AlertCircle aria-hidden="true" className="size-4 text-destructive" />}
      </button>

      {state === "loading" && (
        <div className="w-64" role="status" aria-live="polite">
          <div className="h-1 overflow-hidden rounded-full bg-secondary">
            <motion.div
              className="h-full w-1/3 rounded-full bg-primary"
              initial={reduce ? false : { x: "-100%" }}
              animate={reduce ? undefined : { x: "300%" }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
            />
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">Fetching more reviews…</p>
        </div>
      )}

      {state === "error" && (
        <p role="alert" className="flex items-center justify-center gap-2 text-sm text-destructive">
          <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
          Couldn’t load more reviews. Please try again.
        </p>
      )}
    </div>
  )
}

export function AllReviews() {
  return (
    <ReviewsSection
      reviews={[...REVIEWS, ...MORE_REVIEWS]}
      headingAs="h1"
      footer={<LoadMoreReviews />}
    />
  )
}
