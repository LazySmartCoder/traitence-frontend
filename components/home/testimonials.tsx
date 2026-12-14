"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowUpRight, BadgeCheck, Quote, Sparkles, Star } from "lucide-react"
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
    name: "Dr. Ananya Rao",
    role: "Organisational Psychologist · MindWorks",
    quote:
      "What struck me is how carefully the reports separate signal from noise. Traitence turns a long assessment into language a client can actually use in a session — calm, specific, and never overreaching.",
    initials: "AR",
    rating: 5,
    tags: ["Clinical clarity", "Report depth"],
    base: "#244b37",
    deep: "#0f2419",
    glow: "#bce8a3",
    seed: 31,
  },
  {
    name: "Marcus Feld",
    role: "Talent Director · Northline",
    quote:
      "We use Traitence as a conversation starter, not a verdict. The behavioural lens gives hiring managers a shared vocabulary for strengths, and candidates tell us it feels fairer than a generic personality quiz.",
    initials: "MF",
    rating: 5,
    tags: ["Hiring", "Team fit"],
    base: "#6b4630",
    deep: "#2f1c12",
    glow: "#f3c79a",
    seed: 53,
  },
  {
    name: "Priya Menon",
    role: "Career Coach · Compass Studio",
    quote:
      "Clients arrive with a label and leave with a map. The way each lens is explained — intelligence, personality, behaviour — lets us find the one thread worth working on next.",
    initials: "PM",
    rating: 5,
    tags: ["Coaching", "Career clarity"],
    base: "#2f4858",
    deep: "#152630",
    glow: "#a9d3e4",
    seed: 67,
  },
  {
    name: "Daniel Okafor",
    role: "People Analytics Lead · Brightpath",
    quote:
      "The scoring is transparent and the interpretation stays grounded. It is rare to see a consumer assessment this honest about what it can and cannot tell you.",
    initials: "DO",
    rating: 5,
    tags: ["People analytics", "Ethics"],
    base: "#4a3352",
    deep: "#241829",
    glow: "#e7bdeb",
    seed: 89,
  },
]

const MORE_REVIEWS: Review[] = [
  {
    name: "Sofia Lindqvist",
    role: "Learning & Development Lead · Nordhavn",
    quote:
      "We mapped an entire leadership cohort with Traitence and the follow-up conversations were the best we have had. People finally had a shared, judgement-free language for how they work.",
    initials: "SL",
    rating: 5,
    tags: ["L&D", "Leadership"],
    base: "#3a4a2f",
    deep: "#1a2414",
    glow: "#d8e8b0",
    seed: 103,
  },
  {
    name: "Ravi Kapoor",
    role: "University Careers Advisor · Elmhurst",
    quote:
      "Students often expect a test to tell them who they are. Traitence instead hands them a starting point they can question — which is exactly what I want a nineteen-year-old to do.",
    initials: "RK",
    rating: 5,
    tags: ["Students", "Career direction"],
    base: "#3e354e",
    deep: "#1f1828",
    glow: "#cfc0ea",
    seed: 127,
  },
  {
    name: "Elena Duarte",
    role: "HR Business Partner · Solstice",
    quote:
      "The reports gave our managers words for patterns they had felt but could not name. Performance conversations became more specific and, honestly, more humane.",
    initials: "ED",
    rating: 5,
    tags: ["HR", "Performance"],
    base: "#4c3a28",
    deep: "#251c12",
    glow: "#e9cfa8",
    seed: 149,
  },
  {
    name: "Thomas Berg",
    role: "Founder & Executive Coach · Aperture",
    quote:
      "Most assessments flatter you. This one is willing to say what it does not know — and that restraint is why I trust the parts it does say.",
    initials: "TB",
    rating: 5,
    tags: ["Executive coaching", "Trust"],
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
}: {
  reviews: Review[]
  footer?: ReactNode
  headingAs?: "h1" | "h2"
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
              Psychologists, career coaches and talent leaders on where Traitence helps — and where it stays
              deliberately quiet.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-border/70 bg-card/70 px-5 py-4 shadow-sm backdrop-blur">
            <span className="text-4xl font-semibold tracking-tight">4.9</span>
            <div className="flex flex-col items-start gap-1">
              <Stars value={5} />
              <p className="text-xs text-muted-foreground">from 1,200+ professional reviews</p>
            </div>
          </div>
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
          <p className="text-xs text-muted-foreground">
            Hand-picked from psychologists, coaches and talent leaders.
          </p>
        </div>
      }
    />
  )
}

export function AllReviews() {
  return <ReviewsSection reviews={[...REVIEWS, ...MORE_REVIEWS]} headingAs="h1" />
}
