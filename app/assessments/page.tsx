import type { Metadata } from "next"
import { AssessmentExplorer } from "@/components/assessment-explorer"
import { categories, type CategoryId } from "@/lib/assessments"
import { SiteFooter, SiteHeader } from "@/components/site-header"

const DESCRIPTION =
  "Explore 20 free, research-informed assessments on Traitence. Measure intelligence and cognitive ability, personality, psychology, behaviour and mental strength through puzzles, scales and real-life scenarios. Complete any test in minutes, get detailed reports with radar maps and dimension scores, and discover practical experiments to grow — no clinical diagnosis, just clear self-insight."

export const metadata: Metadata = {
  title: "Assessments",
  description: DESCRIPTION,
  keywords: [
    "Traitence assessments",
    "free online assessments",
    "self-discovery tests",
    "intelligence tests",
    "personality tests",
    "psychology tests",
    "behaviour tests",
    "mental strength tests",
    "free IQ test",
    "emotional intelligence test",
    "big five personality test",
    "cognitive ability assessment",
    "career orientation test",
    "resilience test",
    "stress management assessment",
    "confidence and self-esteem test",
    "leadership potential test",
    "focus and attention test",
    "relationship intelligence test",
    "research-informed psychometric tests",
  ],
  alternates: { canonical: "/assessments" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "Assessments | Traitence",
    description: DESCRIPTION,
    url: "/assessments",
    images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Assessments | Traitence",
    description:
      "20 free, research-informed self-discovery assessments across intelligence, personality, psychology, behaviour and mental strength.",
    images: ["/assets/Logo/LogoCircle.png"],
  },
  robots: { index: true, follow: true },
}

export default async function AssessmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  const valid = new Set<string>(categories.map((c) => c.id))
  const initial: CategoryId | "all" = category && valid.has(category) ? (category as CategoryId) : "all"

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-16 md:py-24">
        <div className="flex flex-col gap-3">
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            Twenty ways to know yourself better.
          </h1>
          <p className="w-full text-pretty leading-relaxed text-muted-foreground">
            Pick any that sparks your curiosity — start with IQ, or explore a few — and discover a little more about
            yourself each time.
          </p>
        </div>
        <AssessmentExplorer initial={initial} />
      </main>
      <SiteFooter />
    </>
  )
}
