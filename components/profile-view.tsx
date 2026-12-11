"use client"

import { motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { assessments, categories, categoryLabel } from "@/lib/assessments"
import { useAuth } from "@/lib/auth"
import { MODULE_BY_CODE, moduleCodeForSlug } from "@/lib/module-codes"
import { MorphBlob } from "./morph-blob"
import { LensCoverage } from "./profile/lens-coverage"

export function ProfileView() {
  const { user } = useAuth()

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

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-foreground p-6 text-background lg:col-span-2 md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 size-72 opacity-80">
            <MorphBlob seed={7} className="size-full" />
          </div>
          <div className="relative flex items-center gap-4">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="size-16 rounded-full object-cover ring-2 ring-background/20" />
            ) : (
              <span className="flex size-16 items-center justify-center rounded-full bg-background/15 text-2xl font-semibold">
                {(user.name || user.email || "?").slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-2xl font-semibold tracking-tight">{user.name || "Your profile"}</p>
              <p className="truncate text-sm text-background/60">
                {user.username ? `@${user.username}` : "No public username yet"}
              </p>
            </div>
          </div>
          <dl className="relative flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-background/60">Email</dt>
              <dd className="truncate font-medium">{user.email}</dd>
            </div>
            {user.mobile && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-background/60">Mobile</dt>
                <dd className="truncate font-medium">{user.mobile}</dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <dt className="text-background/60">Plan</dt>
              <dd className="font-medium">{user.subscribed ? "Subscribed" : "Free"}</dd>
            </div>
          </dl>
          <div className="relative mt-auto flex items-center justify-between gap-4 border-t border-background/10 pt-4 text-sm">
            <span className="text-background/60">Public profile</span>
            <Link
              href={user.username ? `/u/${user.username}` : "/profile"}
              className="inline-flex items-center gap-1 font-medium transition-colors hover:text-background/80"
            >
              {user.username ? "View" : "Set up"}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        <LensCoverage items={coverage} />
      </div>

      <section aria-labelledby="attended" className="flex flex-col gap-4">
        <div>
          <h2 id="attended" className="text-2xl font-semibold tracking-tight">
            Attended assessments
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Reports you&apos;ve completed.</p>
        </div>
        {user.completed.length === 0 ? (
          <div className="rounded-3xl bg-card p-6 text-sm text-muted-foreground">
            You haven&apos;t completed any assessments yet.{" "}
            <Link href="/assessments" className="font-medium text-primary underline-offset-4 hover:underline">
              Explore assessments
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {user.completed.map((item, i) => {
              const module = MODULE_BY_CODE[item.module_id.toUpperCase()]
              const slug = module?.slug ?? item.module_id
              const assessment = module ? assessments.find((a) => a.slug === module.slug) : undefined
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
              return (
                <motion.li
                  key={`${item.module_id}-${item.report_id}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    href={`/assessments/${slug}/results`}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-card p-5 transition-colors hover:bg-muted/60"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{assessment?.title ?? item.module_name}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {assessment ? categoryLabel(assessment.category) : "Assessment"}
                        {item.top_dimension ? ` · Leads with ${item.top_dimension}` : ""}
                      </span>
                      {item.short_description && (
                        <span className="mt-1 line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                          {item.short_description}
                        </span>
                      )}
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1 text-right">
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
                    </span>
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
