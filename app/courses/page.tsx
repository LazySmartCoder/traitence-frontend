import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, Leaf, Sparkles, Sun } from "lucide-react"
import { SiteFooter, SiteHeader } from "@/components/site-header"

const DESCRIPTION =
  "Traitence Courses are guided deep dives into mental growth and wellbeing — covering mindfulness, resilience, self-awareness and personal development. Built for real life and paced for you, each path turns self-insight into practical habits. Courses are coming soon; explore our free assessments while you wait and start discovering yourself today."

export const metadata: Metadata = {
  title: "Courses",
  description: DESCRIPTION,
  keywords: [
    "Traitence Courses",
    "mental growth courses",
    "wellbeing courses",
    "mindfulness courses",
    "resilience courses",
    "self-awareness courses",
    "personal development courses",
    "online self-improvement courses",
    "mental wellbeing learning",
    "emotional intelligence course",
    "personal growth path",
    "mindfulness practice",
    "stress management course",
    "building resilience",
    "self-discovery learning",
    "guided personal growth",
    "mental health education",
    "life skills courses",
    "self-improvement for professionals",
    "Traitence learning",
  ],
  alternates: { canonical: "/courses" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "Courses | Traitence",
    description: DESCRIPTION,
    url: "/courses",
    images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Courses | Traitence",
    description:
      "Guided deep dives into mental growth and wellbeing — mindfulness, resilience, self-awareness and personal development.",
    images: ["/assets/Logo/LogoCircle.png"],
  },
  robots: { index: true, follow: true },
}

const topics = ["Mental growth", "Wellbeing", "Mindfulness", "Resilience", "Self-awareness"]

function GrowthIllustration() {
  return (
    <svg viewBox="0 0 520 420" role="img" aria-label="Illustration of growing plants representing personal growth" className="h-full w-full">
      <defs>
        <linearGradient id="course-sun" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="#e8f5c8" />
        </linearGradient>
        <linearGradient id="course-leaf" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="#5a8a63" />
        </linearGradient>
      </defs>

      <ellipse cx="260" cy="350" rx="210" ry="34" fill="var(--secondary)" opacity="0.8" />
      <ellipse cx="260" cy="350" rx="150" ry="20" fill="var(--accent)" opacity="0.35" />

      <circle cx="392" cy="92" r="54" fill="url(#course-sun)" />
      <circle cx="392" cy="92" r="72" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.8" />
      <g stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" opacity="0.9">
        <line x1="392" y1="8" x2="392" y2="-6" />
        <line x1="392" y1="176" x2="392" y2="190" />
        <line x1="308" y1="92" x2="294" y2="92" />
        <line x1="476" y1="92" x2="490" y2="92" />
        <line x1="332" y1="32" x2="322" y2="22" />
        <line x1="452" y1="152" x2="462" y2="162" />
        <line x1="452" y1="32" x2="462" y2="22" />
        <line x1="332" y1="152" x2="322" y2="162" />
      </g>

      <path d="M120 350 C120 300 118 260 140 220 C160 184 190 170 210 150" fill="none" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
      <path d="M140 252 C110 242 92 220 96 196 C126 200 148 224 150 248" fill="url(#course-leaf)" opacity="0.9" />
      <path d="M168 210 C190 188 214 184 236 194 C224 220 198 236 172 232" fill="url(#course-leaf)" opacity="0.85" />
      <path d="M190 168 C170 150 164 126 174 104 C200 114 216 140 214 164" fill="#8fb98a" opacity="0.9" />
      <circle cx="210" cy="146" r="10" fill="var(--accent)" />
      <circle cx="210" cy="146" r="4" fill="#f7f8f5" opacity="0.9" />

      <path d="M260 350 C260 290 258 245 258 200 C258 160 262 130 260 96" fill="none" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" />
      <path d="M258 286 C220 274 194 246 198 214 C236 220 262 250 264 280" fill="url(#course-leaf)" />
      <path d="M258 246 C296 232 320 204 318 172 C280 178 254 208 252 238" fill="#7fa97a" />
      <path d="M259 196 C224 182 204 154 210 124 C244 132 266 160 266 190" fill="url(#course-leaf)" opacity="0.95" />
      <path d="M260 156 C292 140 308 114 302 86 C272 96 254 124 256 152" fill="#9ac291" />
      <path d="M260 96 C236 78 228 52 238 30 C262 42 274 68 270 92" fill="var(--accent)" opacity="0.95" />
      <path d="M260 96 C284 78 292 52 282 30 C258 42 246 68 250 92" fill="#d6efb8" />

      <path d="M390 350 C388 305 384 272 362 238 C342 206 314 194 296 170" fill="none" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
      <path d="M372 272 C398 262 420 240 418 214 C386 218 362 242 360 266" fill="url(#course-leaf)" opacity="0.9" />
      <path d="M340 224 C314 208 300 182 308 158 C336 168 354 194 352 220" fill="#8fb98a" opacity="0.9" />
      <path d="M314 184 C334 166 352 162 372 170 C362 194 338 206 316 202" fill="url(#course-leaf)" opacity="0.82" />
      <circle cx="296" cy="166" r="9" fill="var(--accent)" />
      <circle cx="296" cy="166" r="3.5" fill="#f7f8f5" opacity="0.9" />

      <g fill="var(--primary)" opacity="0.25">
        <circle cx="86" cy="120" r="3" />
        <circle cx="470" cy="260" r="3" />
        <circle cx="446" cy="292" r="2" />
        <circle cx="70" cy="280" r="2.5" />
        <circle cx="150" cy="70" r="2" />
      </g>
      <g stroke="var(--primary)" strokeLinecap="round" strokeWidth="1.8" opacity="0.35">
        <path d="M74 252l10 10M84 252l-10 10" />
        <path d="M452 210l8 8M460 210l-8 8" />
        <path d="M126 108l8 8M134 108l-8 8" />
      </g>
    </svg>
  )
}

export default function CoursesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-14 md:pt-10 md:pb-20">
        <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 p-6 shadow-sm md:p-10">
          <div className="pointer-events-none absolute -left-20 -top-20 size-56 rounded-full bg-accent/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-10 size-72 rounded-full bg-secondary blur-3xl" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col gap-6">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
                <Sparkles aria-hidden="true" size={14} className="text-primary" />
                Coming soon
              </div>

              <div className="space-y-4">
                <p className="text-sm font-medium text-primary">Traitence Courses</p>
                <h1 className="max-w-xl text-balance text-4xl font-semibold tracking-tight md:text-6xl">
                  Something meaningful is growing here.
                </h1>
                <p className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
                  We don&apos;t have any courses published as of now, but they&apos;ll soon be available on areas of mental growth and wellbeing.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {topics.map((topic) => (
                  <span
                    key={topic}
                    className="inline-flex items-center gap-2 rounded-full bg-secondary/80 px-3 py-2 text-sm text-secondary-foreground"
                  >
                    <span className="size-1.5 rounded-full bg-primary/70" aria-hidden="true" />
                    {topic}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/assessments"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
                >
                  Explore assessments
                  <ArrowUpRight aria-hidden="true" size={16} />
                </Link>
                <p className="text-sm text-muted-foreground">Start discovering yourself while you wait.</p>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[34rem]">
              <div className="absolute -right-2 top-6 hidden rounded-2xl border border-border bg-background/90 px-4 py-3 shadow-sm backdrop-blur sm:block">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Sun aria-hidden="true" size={16} className="text-primary" />
                  Nurture your mind
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Gentle, practical learning paths</p>
              </div>
              <div className="absolute -left-2 bottom-8 hidden rounded-2xl border border-border bg-background/90 px-4 py-3 shadow-sm backdrop-blur sm:block">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Leaf aria-hidden="true" size={16} className="text-primary" />
                  Growth at your pace
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Built for real life</p>
              </div>
              <div className="aspect-[13/10] w-full">
                <GrowthIllustration />
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
