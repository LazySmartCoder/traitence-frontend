"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Loader2, LogOut } from "lucide-react"
import { API_BASE_URL } from "@/lib/api-config"
import { clearEmail, clearSession, loadSession, saveEmail } from "@/lib/store"

type Profile = {
  username: string | null
  name: string
  email: string
  mobile: string
  avatar: string
  subscribed: boolean
}

export function ProfileEditor() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const email = loadSession()?.email
    if (!email) {
      setLoading(false)
      return
    }
    fetch(`${API_BASE_URL}/api/profile/?email=${encodeURIComponent(email)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok || data?.detail) {
          throw new Error(typeof data?.detail === "string" ? data.detail : "Could not load your profile.")
        }
        return data as Profile
      })
      .then((data) => setProfile({ ...data, username: data.username ?? "" }))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load your profile."))
      .finally(() => setLoading(false))
  }, [])

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile) return
    setBusy(true)
    setMsg("")
    setError("")
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(typeof data?.detail === "string" ? data.detail : "Could not save your profile.")
      }
      setProfile({ ...(data as Profile), username: data.username ?? "" })
      if (typeof data.email === "string") saveEmail(data.email)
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
    const session = loadSession()
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: session?.token ?? "", email: session?.email ?? profile?.email ?? "" }),
      })
    } catch {
    } finally {
      clearSession()
      clearEmail()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 rounded-3xl bg-card p-6 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Loading profile...
      </div>
    )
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
