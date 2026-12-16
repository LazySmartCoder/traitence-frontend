import type { Metadata } from "next"
import { Star } from "lucide-react"
import { notFound } from "next/navigation"
import { MorphBlob } from "@/components/morph-blob"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { StartActions } from "@/components/start-actions"
import { assessments, categoryLabel, getAssessment, questionTypeSummary } from "@/lib/assessments"
import { moduleCodeForSlug, slugFromParam } from "@/lib/module-codes"
import { API_BASE_URL } from "@/lib/api-config"

export function generateStaticParams() {
  const codes = assessments.map((a) => ({ slug: moduleCodeForSlug(a.slug) ?? a.slug }))
  const slugs = assessments.map((a) => ({ slug: a.slug }))
  return [...codes, ...slugs]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug: param } = await params
  const realSlug = slugFromParam(param) ?? param
  const a = getAssessment(realSlug)
  if (!a) return {}
  const code = moduleCodeForSlug(realSlug) ?? realSlug
  const category = categoryLabel(a.category)
  const canonicalPath = `/assessments/${code}`
  const title = `${a.title} assessment`
  const keywords = [
    a.title,
    `${a.title} test`,
    `${a.title} assessment`,
    `${category} test`,
    `${category} assessment`,
    "Traitence assessment",
    "free online assessment",
    "self-discovery test",
    "research-informed assessment",
    "personality test",
    "psychology test",
    "intelligence test",
    "behaviour test",
    "mental strength test",
    "free personality test",
    "online psychometric test",
    "self-awareness test",
    "personal growth",
    "strengths assessment",
    "cognitive ability test",
  ]
  return {
    title,
    description: a.description,
    keywords,
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "article",
      siteName: "Traitence",
      title: `${title} | Traitence`,
      description: a.description,
      url: canonicalPath,
      images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Traitence`,
      description: a.description,
      images: ["/assets/Logo/LogoCircle.png"],
    },
    robots: { index: true, follow: true },
  }
}

async function getBankMeta(code: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/${code}`, { cache: "no-store" })
    if (!res.ok) return null
    const data = await res.json()
    const domains = Array.from(new Set((data.questions || []).map((q: any) => q.domain).filter(Boolean))) as string[]
    return { count: data.total_questions ?? 0, domains }
  } catch {
    return null
  }
}

async function getLatestUpvotes(code: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/assessments/upvotes/`, { cache: "no-store" })
    if (!res.ok) return 0
    const data = await res.json()
    const value = data?.upvotes?.[code]
    return typeof value === "number" ? value : 0
  } catch {
    return 0
  }
}

export default async function AssessmentIntro({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: param } = await params
  const slug = slugFromParam(param) ?? param
  const a = getAssessment(slug)
  if (!a) notFound()

  const code = moduleCodeForSlug(slug)
  const [bankMeta, latestUpvotes] = code ? await Promise.all([getBankMeta(code), getLatestUpvotes(code)]) : [null, 0]
  const count = bankMeta?.count || (a.questionCount ?? a.questions.length)
  const domainLabels = (bankMeta?.domains?.length ? bankMeta!.domains : []).map((d) => d.replaceAll("_", " ")).map((d) => d.charAt(0).toUpperCase() + d.slice(1))
  const typeLabels = domainLabels.length ? domainLabels : questionTypeSummary(a)

  return (
    <>
      <SiteHeader />
      <main className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -right-48 top-0 size-[36rem] opacity-60 md:right-0 md:top-10 md:size-[32rem]">
          <MorphBlob seed={a.seed} duration={9} className="size-full" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-24 size-[26rem] md:right-24 md:top-32">
          <MorphBlob seed={a.seed + 4} duration={11} fill="none" stroke="var(--primary)" className="size-full" />
        </div>
        <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-5 py-14 md:py-24">
          <div className="flex max-w-2xl flex-col gap-6">
            <p className="text-sm font-medium text-primary">{categoryLabel(a.category)}</p>
            <h1 className="text-balance text-5xl font-semibold tracking-tight md:text-7xl">{a.title}</h1>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">{a.description}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-start gap-2">
                <Star className="mt-0.5 size-4 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span>
                  {latestUpvotes} Upvotes · {typeLabels.join(", ")}
                </span>
              </span>
            </div>
            <StartActions slug={a.slug} total={count} />
          </div>

          <section aria-labelledby="discover" className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-card p-6 md:col-span-2">
              <h2 id="discover" className="text-xl font-semibold tracking-tight">
                What you&apos;ll discover
              </h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {a.dimensions.map((d) => (
                  <li key={d.key} className="flex gap-3">
                    <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium">{d.label}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d.high.split(".")[0]}.</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-4 rounded-3xl bg-foreground p-6 text-background">
              <h2 className="text-xl font-semibold tracking-tight">Before you begin</h2>
              <ul className="flex flex-col gap-3 text-sm leading-relaxed text-background/75">
                <li>Answer as you usually are, not as you&apos;d like to be.</li>
                <li>Go with your first instinct â€” there are no right answers on trait questions.</li>
                <li>Progress saves automatically on this device.</li>
              </ul>
              <p className="mt-auto border-t border-background/15 pt-4 text-xs leading-relaxed text-background/60">{a.basis}</p>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
