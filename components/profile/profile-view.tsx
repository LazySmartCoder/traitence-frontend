"use client"

import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api-config"
import { loadSession } from "@/lib/store"

type Profile = { username: string; name: string; email: string; mobile: string; avatar: string; subscribed: boolean }

export function ProfileView({ username }: { username?: string }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [msg, setMsg] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const s = loadSession()
    const email = s?.email
    if (!email) { setLoading(false); return }
    fetch(`${API_BASE_URL}/api/profile/?email=${encodeURIComponent(email)}`)
      .then((r) => r.json())
      .then((d) => { if (!d?.detail) setProfile(d) })
      .finally(() => setLoading(false))
  }, [])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!profile) return
    setMsg("")
    const res = await fetch(`${API_BASE_URL}/api/profile/`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    })
    const d = await res.json().catch(() => ({}))
    if (res.ok) { setProfile(d); setMsg("Saved.") } else setMsg(d?.detail || "Could not save.")
  }

  if (loading) return <div className="mx-auto max-w-3xl px-5 py-20 text-muted-foreground">Loading profile...</div>
  if (!profile) return <div className="mx-auto max-w-3xl px-5 py-20"><h1 className="text-3xl font-semibold tracking-tight">My Profile</h1><p className="mt-3 text-muted-foreground">Sign in to view your profile.</p></div>

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <p className="text-sm text-muted-foreground">My Profile</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{profile.name || username || "Your profile"}</h1>
      <p className="mt-2 text-muted-foreground">{profile.email}</p>

      <form onSubmit={save} className="mt-10 flex flex-col gap-5 rounded-3xl bg-card p-6 md:p-8">
        <label className="flex flex-col gap-2 text-sm font-medium">Name
          <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40" />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">Email
          <input value={profile.email} disabled className="rounded-2xl border border-border bg-muted px-4 py-3 text-muted-foreground" />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">Mobile
          <input value={profile.mobile} onChange={(e) => setProfile({ ...profile, mobile: e.target.value })} placeholder="Your mobile number" className="rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40" />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">Avatar URL
          <input value={profile.avatar} onChange={(e) => setProfile({ ...profile, avatar: e.target.value })} placeholder="https://..." className="rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40" />
        </label>
        <label className="flex items-center gap-3 text-sm font-medium">
          <input type="checkbox" checked={profile.subscribed} onChange={(e) => setProfile({ ...profile, subscribed: e.target.checked })} className="size-4" />
          Subscribed
        </label>
        <div className="flex items-center gap-4">
          <button type="submit" className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background">Save profile</button>
          {msg && <span className="text-sm text-muted-foreground">{msg}</span>}
        </div>
      </form>
    </div>
  )
}
