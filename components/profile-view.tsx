"use client"

import { motion } from "motion/react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api-config"
import { assessments, categories, categoryLabel } from "@/lib/assessments"
import { useAllRecords, useHydrated, useSession } from "@/lib/store"
import { MorphBlob } from "./morph-blob"
import { TraitRadar } from "./results/trait-radar"

const SLUGS = assessments.map((a) => a.slug)

type Profile = {
  username: string | null
  name: string
  email: string
  mobile: string
  avatar: string
  subscribed: boolean
}

export function ProfileView() {
  const hydrated = useHydrated()
  const session = useSession()
  const records = useAllRecords(SLUGS)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)

  const email = session?.email

  useEffect(() => {
    if (!email) {
      setProfileLoading(false)
      return
    }
    let active = true
    setProfileLoading(true)
    fetch(`${API_BASE_URL}/api/profile/?email=${encodeURIComponent(email)}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null
        return (await res.json().catch(() => null)) as Profile | null
      })
      .then((data) => {
        if (active && data) setProfile(data)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setProfileLoading(false)
      })
    return () => {
      active = false
    }
  }, [email])

  if (!hydrated) return <div className="min-h-[50vh]" aria-busy="true" />

  const completed = assessments.filter((a) => records[a.slug]?.result)
  const coverage = categories.map((c) => {
    const list = assessments.filter((a) => a.category === c.id)
    return { label: c.label, score: Math.round((100 * list.filter((a) => records[a.slug]?.result).length) / list.length) }
  })

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-foreground p-6 text-background lg:col-span-2 md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 size-72 opacity-80">
            <MorphBlob seed={7} className="size-full" />
          </div>
          {profileLoading ? (
            <p className="relative flex min-h-32 items-center text-sm text-background/60">Loading profile…</p>
          ) : profile ? (
            <>
              <div className="relative flex items-center gap-4">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt=""
                    className="size-16 rounded-full object-cover ring-2 ring-background/20"
                  />
                ) : (
                  <span className="flex size-16 items-center justify-center rounded-full bg-background/15 text-2xl font-semibold">
                    {(profile.name || profile.email || "?").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-2xl font-semibold tracking-tight">{profile.name || "Your profile"}</p>
                  <p className="truncate text-sm text-background/60">
                    {profile.username ? `@${profile.username}` : "No public username yet"}
                  </p>
                </div>
              </div>
              <dl className="relative flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-background/60">Email</dt>
                  <dd className="truncate font-medium">{profile.email}</dd>
                </div>
                {profile.mobile && (
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-background/60">Mobile</dt>
                    <dd className="truncate font-medium">{profile.mobile}</dd>
                  </div>
                )}
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-background/60">Plan</dt>
                  <dd className="font-medium">{profile.subscribed ? "Subscribed" : "Free"}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="relative text-sm text-background/60">Sign in to see your profile details.</p>
          )}
        </div>

        <div className="rounded-3xl bg-card p-6 lg:col-span-3">
          <h2 className="text-xl font-semibold tracking-tight">Lens coverage</h2>
          <p className="mt-1 text-sm text-muted-foreground">How much of each lens you&apos;ve explored.</p>
          <TraitRadar data={coverage} />
        </div>
      </div>

      <section aria-labelledby="attended" className="flex flex-col gap-4">
        <div>
          <h2 id="attended" className="text-2xl font-semibold tracking-tight">
            Attended assessments
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Reports you&apos;ve completed.</p>
        </div>
        {completed.length === 0 ? (
          <div className="rounded-3xl bg-card p-6 text-sm text-muted-foreground">
            You haven&apos;t completed any assessments yet.{" "}
            <Link href="/#explore" className="font-medium text-primary underline-offset-4 hover:underline">
              Explore assessments
            </Link>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {completed.map((a, i) => {
              const r = records[a.slug]
              const top = r?.result ? [...r.result.dimensions].sort((x, y) => y.score - x.score)[0] : null
              return (
                <motion.li
                  key={a.slug}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    href={`/assessments/${a.slug}/results`}
                    className="flex h-full flex-col gap-2 rounded-2xl bg-card p-5 transition-colors hover:bg-muted/60"
                  >
                    <span className="font-semibold">{a.title}</span>
                    <span className="text-sm text-muted-foreground">{categoryLabel(a.category)}</span>
                    {r?.result && (
                      <span className="text-sm text-muted-foreground">
                        {r.result.correct ? `${r.result.overall}% correct` : `Leads with ${top?.label}`}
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
