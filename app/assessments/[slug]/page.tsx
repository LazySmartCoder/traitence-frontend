import type { Metadata } from "next"
import { Clock, ListChecks } from "lucide-react"
import { notFound } from "next/navigation"
import { MorphBlob } from "@/components/morph-blob"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { StartActions } from "@/components/start-actions"
import { assessments, categoryLabel, getAssessment, questionTypeSummary } from "@/lib/assessments"

export function generateStaticParams() {
  return assessments.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = getAssessment(slug)
  return a ? { title: `${a.title} assessment`, description: a.description } : {}
}

export default async function AssessmentIntro({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = getAssessment(slug)
  if (!a) notFound()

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
              <span className="flex items-center gap-2">
                <Clock className="size-4" aria-hidden="true" />
                About {a.minutes} minutes
              </span>
              <span className="flex items-center gap-2">
                <ListChecks className="size-4" aria-hidden="true" />
                {a.questions.length} questions · {questionTypeSummary(a).join(", ")}
              </span>
            </div>
            <StartActions slug={a.slug} total={a.questions.length} />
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
                <li>Go with your first instinct — there are no right answers on trait questions.</li>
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
