"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { AlertTriangle, Loader2, MailCheck, ShieldCheck, Trash2, X } from "lucide-react"
import { apiFetch } from "@/lib/api-client"
import { useAuth } from "@/lib/auth"

type Profile = {
  username: string | null
  name: string
  email: string
  mobile: string
  avatar: string
  subscribed: boolean
  show_public_details: boolean
  show_public_reports: boolean
}

export function ProfileEditor() {
  const router = useRouter()
  const { user, refresh, logout } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(user)
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteError, setDeleteError] = useState("")
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")
  const [emailDraft, setEmailDraft] = useState("")
  const [emailChallenge, setEmailChallenge] = useState("")
  const [emailOtp, setEmailOtp] = useState("")
  const [emailMsg, setEmailMsg] = useState("")
  const [emailError, setEmailError] = useState("")

  useEffect(() => {
    setProfile(user)
    setEmailDraft(user?.email ?? "")
    setEmailChallenge("")
    setEmailOtp("")
  }, [user])

  useEffect(() => {
    if (!showDeleteModal) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleting) setShowDeleteModal(false)
    }
    document.addEventListener("keydown", onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [showDeleteModal, deleting])

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile) return

    const nextEmail = emailDraft.trim().toLowerCase()
    const emailChanged = nextEmail !== (profile.email || "").toLowerCase()
    let username = profile.username
    let email = profile.email

    setBusy(true)
    setMsg("")
    setError("")
    setEmailMsg("")
    setEmailError("")

    try {
      if (emailChanged) {
        if (!nextEmail || !nextEmail.includes("@")) {
          throw new Error("Enter a valid email address.")
        }
        if (!emailChallenge) {
          const res = await apiFetch("/auth/change-email/request/", {
            method: "POST",
            body: JSON.stringify({ email: nextEmail }),
          })
          const data = await res.json().catch(() => ({}))
          if (!res.ok) {
            throw new Error(typeof data?.detail === "string" ? data.detail : "Could not send the verification code.")
          }
          setEmailChallenge(String(data.challenge || ""))
          setEmailOtp("")
          setEmailMsg(`Verification code sent to ${nextEmail}. Enter it below to confirm the change.`)
          return
        }
        if (emailOtp.length < 6) {
          setEmailError("Enter the 6-digit code sent to your new email.")
          return
        }
        const res = await apiFetch("/auth/change-email/verify/", {
          method: "POST",
          body: JSON.stringify({ email: nextEmail, otp: emailOtp, challenge: emailChallenge }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          setEmailChallenge("")
          setEmailOtp("")
          throw new Error(typeof data?.detail === "string" ? data.detail : "Could not verify that code.")
        }
        const wasEmailUsername = (profile.username || "").toLowerCase() === (profile.email || "").toLowerCase()
        if (wasEmailUsername) username = nextEmail
        email = nextEmail
        setEmailChallenge("")
        setEmailOtp("")
        setEmailDraft(nextEmail)
      }

      const res = await apiFetch("/profile/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, name: profile.name, mobile: profile.mobile, avatar: profile.avatar, show_public_details: profile.show_public_details, show_public_reports: profile.show_public_reports }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(typeof data?.detail === "string" ? data.detail : "Could not save your profile.")
      }
      const saved = data as Profile
      setProfile({ ...saved, username: saved.username ?? "", email: saved.email ?? email })
      setEmailDraft(saved.email ?? email)
      await refresh()
      setMsg("Saved.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your profile.")
    } finally {
      setBusy(false)
    }
  }

  async function deleteAccount() {
    if (deleting) return
    setDeleting(true)
    setDeleteError("")
    try {
      const res = await apiFetch("/auth/delete-account/", { method: "DELETE" })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(typeof data?.detail === "string" ? data.detail : "Could not delete your account.")
      }
      await logout()
      router.replace("/")
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Could not delete your account.")
      setDeleting(false)
    }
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
      <div>
        <h2 id="profile-editor" className="text-xl font-semibold tracking-tight">Edit profile</h2>
        <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Update your details and choose a unique username so others can view the reports you have completed.
        </p>
      </div>

      <form onSubmit={save} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm font-medium">
          Username
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">/u/</span>
            <input
              required
              minLength={3}
              maxLength={30}
              pattern="[a-z0-9](?:[a-z0-9_-]{1,28}[a-z0-9])?"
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
              required
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
              placeholder="Your display name"
              className="rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">
            Mobile
            <input
              required
              type="tel"
              minLength={7}
              value={profile.mobile}
              onChange={(event) => setProfile({ ...profile, mobile: event.target.value })}
              placeholder="+91 90000 00000"
              className="rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40"
            />
          </label>
        </div>
        <div className="flex flex-col gap-2 text-sm font-medium">
          <span>Email</span>
          <input
            type="email"
            required
            value={emailDraft}
            onChange={(event) => {
              setEmailDraft(event.target.value)
              setEmailError("")
              setEmailMsg("")
              if (emailChallenge) {
                setEmailChallenge("")
                setEmailOtp("")
              }
            }}
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none focus:border-foreground/40"
          />
          <span className="text-xs font-normal text-muted-foreground">
            Changing your email sends a verification code. Enter it and save to confirm.
          </span>
          {emailChallenge && (
            <div className="mt-1 flex flex-col gap-2 rounded-2xl border border-border bg-muted/30 p-3">
              <p className="flex items-center gap-1.5 text-xs font-normal leading-relaxed text-muted-foreground">
                <MailCheck className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  Enter the 6-digit code sent to{" "}
                  <span className="font-medium text-foreground">{emailDraft.trim().toLowerCase()}</span>.
                </span>
              </p>
              <input
                required
                minLength={4}
                maxLength={6}
                pattern="[0-9]{4,6}"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={emailOtp}
                onChange={(event) => setEmailOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 font-medium tracking-[0.35em] outline-none focus:border-foreground/40"
              />
            </div>
          )}
          {emailMsg && (
            <span className="flex items-center gap-1.5 text-xs font-normal text-primary">
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
              {emailMsg}
            </span>
          )}
          {emailError && (
            <span role="alert" className="text-xs font-normal text-red-600">
              {emailError}
            </span>
          )}
        </div>
        <fieldset className="flex flex-col gap-2 text-sm font-medium">
          <legend>Public reports</legend>
          <p className="text-xs font-normal leading-relaxed text-muted-foreground">
            Choose whether your completed reports are visible on your public profile.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                profile.show_public_reports ? "border-foreground/40 bg-muted/40" : "border-border hover:bg-muted/30"
              }`}
            >
              <input
                type="radio"
                name="show_public_reports"
                checked={profile.show_public_reports}
                onChange={() => setProfile({ ...profile, show_public_reports: true })}
                className="size-4 accent-foreground"
              />
              <span className="flex flex-col">
                <span>Show reports</span>
                <span className="text-xs font-normal text-muted-foreground">Completed reports appear on your public profile.</span>
              </span>
            </label>
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                !profile.show_public_reports ? "border-foreground/40 bg-muted/40" : "border-border hover:bg-muted/30"
              }`}
            >
              <input
                type="radio"
                name="show_public_reports"
                checked={!profile.show_public_reports}
                onChange={() => setProfile({ ...profile, show_public_reports: false })}
                className="size-4 accent-foreground"
              />
              <span className="flex flex-col">
                <span>Keep reports private</span>
                <span className="text-xs font-normal text-muted-foreground">Only your name shows on your public profile.</span>
              </span>
            </label>
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2 text-sm font-medium">
          <legend>Public details</legend>
          <p className="text-xs font-normal leading-relaxed text-muted-foreground">
            Choose whether your email and phone number are visible on your public profile.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                profile.show_public_details ? "border-foreground/40 bg-muted/40" : "border-border hover:bg-muted/30"
              }`}
            >
              <input
                type="radio"
                name="show_public_details"
                checked={profile.show_public_details}
                onChange={() => setProfile({ ...profile, show_public_details: true })}
                className="size-4 accent-foreground"
              />
              <span className="flex flex-col">
                <span>Show publicly</span>
                <span className="text-xs font-normal text-muted-foreground">Email and phone are visible.</span>
              </span>
            </label>
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                !profile.show_public_details ? "border-foreground/40 bg-muted/40" : "border-border hover:bg-muted/30"
              }`}
            >
              <input
                type="radio"
                name="show_public_details"
                checked={!profile.show_public_details}
                onChange={() => setProfile({ ...profile, show_public_details: false })}
                className="size-4 accent-foreground"
              />
              <span className="flex flex-col">
                <span>Keep private</span>
                <span className="text-xs font-normal text-muted-foreground">Only your name and reports show.</span>
              </span>
            </label>
          </div>
        </fieldset>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {busy ? "Saving..." : "Save"}
          </button>
          {msg && <span className="text-sm text-primary">{msg}</span>}
          {error && (
            <span role="alert" className="text-sm text-red-600">
              {error}
            </span>
          )}
        </div>
      </form>

      <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-red-600">Delete account</h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
            Permanently delete your account, profile and all reports. This action cannot be undone.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDeleteError("")
            setShowDeleteModal(true)
          }}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-red-300 px-5 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          Delete account
        </button>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {showDeleteModal && (
              <motion.div
                key="delete-account-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                onClick={() => {
                  if (!deleting) setShowDeleteModal(false)
                }}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="delete-account-title"
                  aria-describedby="delete-account-description"
                  initial={{ opacity: 0, scale: 0.95, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ type: "spring", stiffness: 240, damping: 24 }}
                  onClick={(event) => event.stopPropagation()}
                  className="relative w-full max-w-md rounded-3xl bg-card p-6 text-left shadow-2xl ring-1 ring-black/5 sm:p-7"
                >
                  <button
                    type="button"
                    onClick={() => !deleting && setShowDeleteModal(false)}
                    disabled={deleting}
                    aria-label="Close"
                    className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                  <div className="flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <AlertTriangle className="size-6" aria-hidden="true" />
                  </div>
                  <h2 id="delete-account-title" className="mt-4 text-xl font-semibold tracking-tight">
                    Delete your account?
                  </h2>
                  <p id="delete-account-description" className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    This permanently removes your profile, all completed reports and your Traitence Plus access. This
                    action cannot be undone.
                  </p>
                  {deleteError && (
                    <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
                      {deleteError}
                    </p>
                  )}
                  <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setShowDeleteModal(false)}
                      disabled={deleting}
                      className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteAccount()}
                      disabled={deleting}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                    >
                      {deleting ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="size-4" aria-hidden="true" />
                      )}
                      {deleting ? "Deleting..." : "Delete account"}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  )
}
