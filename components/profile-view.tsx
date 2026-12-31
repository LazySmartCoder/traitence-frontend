"use client"

import { motion } from "motion/react"
import { ArrowRight, CreditCard, Crown, Lock, Mail, Pencil, Phone } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { assessments, categories, categoryLabel } from "@/lib/assessments"
import { useAuth } from "@/lib/auth"
import { MODULE_BY_CODE, moduleCodeForSlug } from "@/lib/module-codes"
import { MorphBlob } from "./morph-blob"
import { LensCoverage } from "./profile/lens-coverage"

export type ProfileData = {
  username: string | null
  name: string
  email?: string
  mobile?: string
  avatar: string
  subscribed?: boolean
  show_public_reports?: boolean
  details?: { email?: string | null; mobile?: string | null; is_masked?: boolean } | null
  completed: {
    module_id: string
    module_name: string
    overall_score: number | null
    completed_at: string | null
    report_id: number
    report_uid?: string | null
    purchased?: boolean
    top_dimension?: string | null
    short_description?: string | null
    summary?: string | null
    archetype?: {
      id?: string | null
      name?: string | null
      tagline?: string | null
      theme?: string | null
      image_url?: string | null
      image_query?: string | null
    } | null
    historical_figure?: {
      id?: string | null
      name?: string | null
      role?: string | null
      image_url?: string | null
    } | null
  }[]
}

async function resolveWikiImage(name?: string | null, fallbackName?: string | null): Promise<string | null> {
  const names = [...new Set([name, fallbackName].map((value) => (value || "").trim()).filter(Boolean))]
  for (const key of names) {
    const queries = [key]
    if (key.toLowerCase().startsWith("the ")) queries.push(key.slice(4))
    for (const query of queries) {
      try {
        const searchUrl =
          "https://en.wikipedia.org/w/api.php?action=query&generator=search" +
          "&gsrnamespace=0&gsrlimit=5&prop=pageimages&piprop=thumbnail" +
          "&pithumbsize=500&pilicense=free&formatversion=2&format=json&origin=*" +
          `&gsrsearch=${encodeURIComponent(query)}`
        const res = await fetch(searchUrl)
        if (res.ok) {
          const json = await res.json()
          const pages: any[] = json?.query?.pages ?? []
          const src = [...pages]
            .sort((a, b) => (a?.index ?? 999) - (b?.index ?? 999))
            .find((page) => typeof page?.thumbnail?.source === "string")?.thumbnail?.source
          if (typeof src === "string" && src) return src
        }
        const titleUrl =
          "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail" +
          "&pithumbsize=500&pilicense=free&redirects=1&formatversion=2&format=json&origin=*" +
          `&titles=${encodeURIComponent(query)}`
        const titleRes = await fetch(titleUrl)
        if (!titleRes.ok) continue
        const titleJson = await titleRes.json()
        const titleSrc = titleJson?.query?.pages?.[0]?.thumbnail?.source
        if (typeof titleSrc === "string" && titleSrc) return titleSrc
      } catch {
        // try the next candidate query
      }
    }
  }
  return null
}

function ProfileCardImage({
  src,
  fallbackSrc,
  fallbackNames,
  alt,
  seed,
  className,
}: {
  src?: string | null
  fallbackSrc?: string | null
  fallbackNames: (string | null | undefined)[]
  alt: string
  seed: number
  className?: string
}) {
  const directCandidates = [...new Set([src, fallbackSrc].filter((value): value is string => Boolean(value)))]
  const [candidateIndex, setCandidateIndex] = useState(0)
  const [wikiCandidates, setWikiCandidates] = useState<string[]>([])
  const [needsWikiFallback, setNeedsWikiFallback] = useState(directCandidates.length === 0)
  const directCandidateKey = directCandidates.join("\u0000")
  const fallbackNameKey = fallbackNames.map((value) => value?.trim() ?? "").join("\u0000")

  useEffect(() => {
    if (!needsWikiFallback) return
    let active = true
    void (async () => {
      const candidates: string[] = []
      const currentDirectCandidates = directCandidateKey.split("\u0000").filter(Boolean)
      for (const fallbackName of [...new Set(fallbackNameKey.split("\u0000").filter(Boolean))]) {
        const imageUrl = await resolveWikiImage(fallbackName, fallbackName)
        if (imageUrl && !currentDirectCandidates.includes(imageUrl) && !candidates.includes(imageUrl)) {
          candidates.push(imageUrl)
        }
      }
      if (active) setWikiCandidates(candidates)
    })()
    return () => {
      active = false
    }
  }, [directCandidateKey, fallbackNameKey, needsWikiFallback])

  const imageSrc = directCandidates[candidateIndex] ?? wikiCandidates[candidateIndex - directCandidates.length]
  if (!imageSrc) return <MorphBlob seed={seed} className={className ?? "size-full"} />
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      onError={() => {
        const nextIndex = candidateIndex + 1
        setCandidateIndex(nextIndex)
        if (nextIndex >= directCandidates.length) setNeedsWikiFallback(true)
      }}
    />
  )
}

export function ProfileView({ profile, mode = "self" }: { profile?: ProfileData; mode?: "self" | "public" } = {}) {
  const { user: authUser } = useAuth()
  const [showPlanTip, setShowPlanTip] = useState(false)
  const isPublic = mode === "public"
  const user = profile ?? (authUser as ProfileData | null)

  if (!user) {
    return (
      <div className="rounded-3xl bg-card p-6 text-sm text-muted-foreground">
        Sign in to see your profile details.{" "}
        <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Log in
        </Link>
      </div>
    )
  }

  const completedCodes = new Set(user.completed.map((item) => item.module_id.toUpperCase()))
  const coverage = categories.map((category) => {
    const list = assessments.filter((assessment) => assessment.category === category.id)
    const done = list.filter((assessment) =>
      completedCodes.has((moduleCodeForSlug(assessment.slug) ?? assessment.slug).toUpperCase()),
    ).length
    return {
      id: category.id,
      label: category.label,
      done,
      total: list.length,
      score: list.length ? Math.round((100 * done) / list.length) : 0,
    }
  })

  const contactEmail = isPublic ? (user.details?.email ?? null) : (user.email ?? null)
  const contactMobile = isPublic ? (user.details?.mobile ?? null) : (user.mobile ?? null)
  const detailsMasked = Boolean(isPublic && user.details?.is_masked)

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-foreground p-6 text-background lg:col-span-2 md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 size-72 opacity-80">
            <MorphBlob seed={7} className="size-full" />
          </div>
          <div className="relative flex items-center gap-4">
            <div className="relative shrink-0">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name ? `${user.name} profile photo` : "Profile photo"} className="size-16 rounded-full object-cover ring-2 ring-background/20" />
              ) : (
                <span className="flex size-16 items-center justify-center rounded-full bg-background/15 text-2xl font-semibold">
                  {(user.name || contactEmail || "?").slice(0, 1).toUpperCase()}
                </span>
              )}
              {user.subscribed && (
                <span className="absolute -bottom-1 -right-1 z-20">
                  <button
                    type="button"
                    aria-label="Traitence Plus"
                    aria-expanded={showPlanTip}
                    onMouseEnter={() => setShowPlanTip(true)}
                    onMouseLeave={() => setShowPlanTip(false)}
                    onFocus={() => setShowPlanTip(true)}
                    onBlur={() => setShowPlanTip(false)}
                    onClick={() => setShowPlanTip(true)}
                    className="flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 shadow-sm ring-2 ring-foreground transition-transform hover:scale-110 focus:outline-none focus-visible:ring-4"
                  >
                    <Crown className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  </button>
                  {showPlanTip && (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute left-0 top-full z-50 mt-2 w-max whitespace-nowrap rounded-lg bg-background px-2.5 py-1.5 text-left text-xs font-medium leading-snug text-foreground shadow-lg ring-1 ring-black/5"
                    >
                      Traitence Plus
                      <span
                        aria-hidden="true"
                        className="absolute bottom-full left-2 size-2 translate-y-1/2 rotate-45 bg-background"
                      />
                    </span>
                  )}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-2xl font-semibold tracking-tight">{user.name || "Your profile"}</p>
              <p className="truncate text-sm text-background/60">
                {user.username ? `@${user.username}` : (isPublic ? "Traitence member" : "No public username yet")}
              </p>
            </div>
          </div>
          <div className="relative flex flex-col gap-2.5 text-sm">
            {contactEmail && (
              <div className="flex items-center gap-3 rounded-2xl border border-background/15 bg-background/[0.06] px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/10 text-background/70">
                  <Mail className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-background/50">Email</p>
                  {detailsMasked ? (
                    <p className="truncate font-medium tracking-wide">{contactEmail}</p>
                  ) : (
                    <a href={`mailto:${contactEmail}`} className="truncate font-medium underline-offset-4 hover:underline block">
                      {contactEmail}
                    </a>
                  )}
                </div>
              </div>
            )}
            {contactMobile && (
              <div className="flex items-center gap-3 rounded-2xl border border-background/15 bg-background/[0.06] px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/10 text-background/70">
                  <Phone className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-background/50">Mobile</p>
                  {detailsMasked ? (
                    <p className="truncate font-medium tracking-wide">{contactMobile}</p>
                  ) : (
                    <a href={`tel:${contactMobile}`} className="truncate font-medium underline-offset-4 hover:underline block">
                      {contactMobile}
                    </a>
                  )}
                </div>
              </div>
            )}
            {!isPublic && (
              <>
                <Link
                  href="/you/edit"
                  className="group flex items-center gap-3 rounded-2xl border border-background/15 bg-background/[0.06] px-4 py-3 transition-colors hover:bg-background/[0.12]"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/10 text-background/70">
                    <Pencil className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-background/50">Actions</span>
                    <span className="block font-medium">Edit profile</span>
                  </span>
                  <ArrowRight className="size-4 text-background/50 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/manage-subscription"
                  className="group flex items-center gap-3 rounded-2xl border border-background/15 bg-background/[0.06] px-4 py-3 transition-colors hover:bg-background/[0.12]"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/10 text-background/70">
                    <CreditCard className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-background/50">Subscription</span>
                    <span className="block font-medium">Manage subscription</span>
                  </span>
                  <ArrowRight className="size-4 text-background/50 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
          {!isPublic && (
            <div className="relative mt-auto flex items-center justify-between gap-4 border-t border-background/10 pt-4 text-sm">
              <span className="text-background/60">Public profile</span>
              <Link
                href={user.username ? `/u/${user.username}` : "/you/edit"}
                className="inline-flex items-center gap-1 font-medium transition-colors hover:text-background/80"
              >
                {user.username ? "View" : "Set up"}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </div>

        <LensCoverage items={coverage} />
      </div>

      <section aria-labelledby="attended" className="flex flex-col gap-4">
        <div>
          <h2 id="attended" className="text-2xl font-semibold tracking-tight">
            Attended assessments
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{isPublic ? "Reports completed on Traitence." : "Reports you've completed."}</p>
        </div>
        {user.completed.length === 0 ? (
          <div className="rounded-3xl bg-card p-6 text-sm text-muted-foreground">
            {isPublic && user.show_public_reports === false ? "This member has chosen to keep their reports private." : isPublic ? "No completed reports to show yet." : (
              <>
                You haven&apos;t completed any assessments yet.{" "}
                <Link href="/assessments" className="font-medium text-primary underline-offset-4 hover:underline">
                  Explore assessments
                </Link>
              </>
            )}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {user.completed.map((item, i) => {
              const module = MODULE_BY_CODE[item.module_id.toUpperCase()]
              const code = module?.code ?? item.module_id
              const slug = module?.slug ?? item.module_id
              const reportRef = item.report_uid || item.report_id
              const assessment = module ? assessments.find((a) => a.slug === module.slug) : undefined
              const archetype = item.archetype
              const historical = item.historical_figure
              const completedAt = item.completed_at ? new Date(item.completed_at) : null
              const completedDate =
                completedAt && !Number.isNaN(completedAt.getTime())
                  ? new Intl.DateTimeFormat("en", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      timeZone: "UTC",
                    }).format(completedAt)
                  : null
              const desc = item.short_description || item.summary
              const unlocked = Boolean(user.subscribed || item.purchased)
              return (
                <motion.li
                  key={`${item.module_id}-${reportRef}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    href={isPublic ? `/assessments/${code}` : `/assessments/${code}/results/${reportRef}`}
                    className="group relative flex flex-col overflow-hidden rounded-2xl bg-card transition-colors hover:bg-muted/60"
                    aria-label={unlocked ? undefined : "Locked report"}
                  >
                    <div className={unlocked ? "flex flex-col" : "flex flex-col select-none blur-[6px]"}>
                      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-muted sm:aspect-[21/9]">
                        <ProfileCardImage
                          key={`${item.module_id}-${item.report_id}-${historical?.name ?? ""}-${historical?.image_url ?? ""}-${archetype?.name ?? ""}-${archetype?.image_url ?? ""}`}
                          src={
                            historical?.image_url &&
                            (historical.image_url.startsWith("http") || historical.image_url.startsWith("/"))
                              ? historical.image_url
                              : null
                          }
                          fallbackSrc={
                            archetype?.image_url &&
                            (archetype.image_url.startsWith("http") || archetype.image_url.startsWith("/"))
                              ? archetype.image_url
                              : null
                          }
                          fallbackNames={[historical?.name, archetype?.image_query, archetype?.name]}
                          alt={historical?.name ? `${historical.name} historical figure` : "Historical figure"}
                          seed={(assessment?.seed ?? 11) + i}
                          className="size-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
                        />
                        {historical?.name && (
                          <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-3 sm:p-4">
                            <span className="line-clamp-1 text-sm font-semibold text-white drop-shadow sm:text-base">
                              {historical.name}
                            </span>
                            {historical.role && (
                              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/90 backdrop-blur">
                                {historical.role}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-start sm:gap-6 sm:p-5">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{assessment?.title ?? item.module_name}</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            {assessment ? categoryLabel(assessment.category) : "Assessment"}
                            {item.top_dimension ? ` ? Leads with ${item.top_dimension}` : ""}
                          </span>
                          {archetype?.tagline && (
                            <span className="mt-1 block text-sm font-medium text-primary/90">{archetype.tagline}</span>
                          )}
                          {desc && (
                            <span className="mt-1 line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                              {desc}
                            </span>
                          )}
                        </span>
                        <span className="flex shrink-0 flex-row items-center justify-between gap-2 sm:flex-col sm:items-end sm:gap-1 sm:text-right">
                          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium tabular-nums text-secondary-foreground">
                            {item.overall_score === null ? "Score unavailable" : `${Math.round(item.overall_score)}%`}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {completedDate ? (
                              <time dateTime={item.completed_at ?? undefined}>{completedDate}</time>
                            ) : (
                              "Date unavailable"
                            )}
                          </span>
                          {!isPublic && (
                            <span className="text-[10px] uppercase tracking-wide text-muted-foreground/70">Report {reportRef}</span>
                          )}
                        </span>
                      </div>
                    </div>
                    {!unlocked && (
                      <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-foreground shadow-sm ring-1 ring-black/5">
                        <Lock className="size-3" aria-hidden="true" />
                        Locked
                      </span>
                    )}
                  </Link>
                </motion.li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
