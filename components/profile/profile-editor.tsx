"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowUpRight, Loader2, LogOut } from "lucide-react"
import { apiFetch } from "@/lib/api-client"
import { useAuth } from "@/lib/auth"

type Profile = {
  username: string | null
  name: string
  email: string
  mobile: string
  avatar: string
  subscribed: boolean
}

export function ProfileEditor() {
  const router = useRouter()
  const { user, refresh, logout: endSession } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(user)
  const [busy, setBusy] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    setProfile(user)
  }, [user])

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile) return
    setBusy(true)
    setMsg("")
    setError("")
    try {
      const res = await apiFetch("/profile/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: profile.username, name: profile.name, mobile: profile.mobile, avatar: profile.avatar }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(typeof data?.detail === "string" ? data.detail : "Could not save your profile.")
      }
      setProfile({ ...(data as Profile), username: data.username ?? "" })
      await refresh()
      setMsg("Saved.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your profile.")
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    if (loggingOut) return
    setLoggingOut(true)
    await endSession()
    router.replace("/")
  }

  if (!profile) {
    return (
      <div className="rounded-3xl bg-card p-6">
        <p className="text-sm text-muted-foreground">{error || "Sign in to edit your profile."}</p>
      </div>
    )
  }

  return (
    <section aria-labelledby="profile-editor" className="rounded-3xl bg-card p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="profile-editor" className="text-xl font-semibold tracking-tight">Public profile</h2>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted-foreground">
            Choose a unique username so others can view the reports you have completed.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {profile.username && (
            <Link
              href={`/u/${encodeURIComponent(profile.username)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:border-foreground/40"
            >
              View public page
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-60"
          >
            {loggingOut ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <LogOut className="size-4" aria-hidden="true" />}
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>

      <form onSubmit={save} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm font-medium">
          Username
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">/u/</span>
            <input
              value={profile.username ?? ""}
              onChange={(event) => setProfile({ ...profile, username: event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "") })}
              placeholder="your-name"
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40"
            />
          </div>
          <span className="text-xs font-normal text-muted-foreground">3-30 lowercase letters, numbers, hyphens or underscores.</span>
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium">
            Name
            <input
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
              placeholder="Your display name"
              className="rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">
            Avatar URL
            <input
              value={profile.avatar}
              onChange={(event) => setProfile({ ...profile, avatar: event.target.value })}
              placeholder="https://..."
              className="rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {busy ? "Saving..." : "Save profile"}
          </button>
          {msg && <span className="text-sm text-primary">{msg}</span>}
          {error && (
            <span role="alert" className="text-sm text-red-600">
              {error}
            </span>
          )}
        </div>
      </form>
    </section>
  )
}
