import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { API_BASE_URL } from "@/lib/api-config"

type CompletedReport = {
  module_id: string
  module_name: string
  overall_score: number | null
  completed_at: string | null
  report_id: number
  summary: string
  short_description?: string | null
}

type PublicProfile = {
  username: string
  name: string
  avatar: string
  details?: { email?: string | null; mobile?: string | null } | null
  completed: CompletedReport[]
}

async function getProfile(username: string): Promise<PublicProfile | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/u/${encodeURIComponent(username)}/`, { cache: "no-store" })
    if (!res.ok) return null
    return (await res.json()) as PublicProfile
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params
  const profile = await getProfile(decodeURIComponent(username))
  const robots = { index: false, follow: true } as const
  return profile
    ? { title: `${profile.name} (@${profile.username})`, description: `${profile.name} on Traitence.`, robots }
    : { title: "Profile not found", robots }
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const profile = await getProfile(decodeURIComponent(username))
  if (!profile) notFound()

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-4xl flex-col gap-10 px-5 py-12 md:py-20">
        <header className="flex flex-wrap items-center gap-5">
          {profile.avatar ? (
            <img src={profile.avatar} alt="" className="size-20 rounded-full object-cover" />
          ) : (
            <span className="flex size-20 items-center justify-center rounded-full bg-foreground text-2xl font-semibold text-background">
              {profile.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div>
            <p className="text-sm text-muted-foreground">@{profile.username}</p>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{profile.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {profile.completed.length} completed {profile.completed.length === 1 ? "assessment" : "assessments"}
            </p>
          </div>
        </header>

        {profile.details && (profile.details.email || profile.details.mobile) && (
          <section aria-labelledby="contact" className="flex flex-col gap-3 rounded-3xl bg-card p-6">
            <h2 id="contact" className="text-lg font-semibold tracking-tight">
              Contact
            </h2>
            <dl className="flex flex-col gap-2 text-sm">
              {profile.details.email && (
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="font-medium text-muted-foreground">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${profile.details.email}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {profile.details.email}
                    </a>
                  </dd>
                </div>
              )}
              {profile.details.mobile && (
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="font-medium text-muted-foreground">Phone</dt>
                  <dd>
                    <a href={`tel:${profile.details.mobile}`} className="underline-offset-4 hover:underline">
                      {profile.details.mobile}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {profile.completed.length === 0 ? (
          <p className="rounded-3xl bg-card p-6 text-sm text-muted-foreground">No completed reports to show yet.</p>
        ) : (
          <ul className="grid gap-4">
            {profile.completed.map((report) => (
              <li key={report.module_id} className="rounded-3xl bg-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{report.module_id}</p>
                    <h2 className="text-xl font-semibold tracking-tight">{report.module_name}</h2>
                  </div>
                  {typeof report.overall_score === "number" && (
                    <span className="rounded-full bg-muted px-3 py-1 text-sm font-semibold">{Math.round(report.overall_score)}%</span>
                  )}
                </div>
                {(report.short_description || report.summary) && (
                  <p className="mt-3 whitespace-pre-line text-pretty text-sm leading-relaxed text-muted-foreground">
                    {report.short_description || report.summary}
                  </p>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  {report.completed_at
                    ? new Date(report.completed_at).toLocaleDateString(undefined, { dateStyle: "medium" })
                    : "Completion date unavailable"}
                </p>
              </li>
            ))}
          </ul>
        )}

        <Link href="/assessments" className="inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
          Explore assessments
        </Link>
      </main>
      <SiteFooter />
    </>
  )
}
