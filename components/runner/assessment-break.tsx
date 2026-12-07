"use client"

import { AnimatePresence, motion } from "motion/react"
import {
  ArrowRight,
  AtSign,
  Check,
  Coffee,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  RotateCw,
  ShieldCheck,
  User,
} from "lucide-react"
import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api-config"
import { loadSession, saveSession, type Session } from "@/lib/store"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"

const BREAK_SECONDS = 120
const RESEND_SECONDS = 30
const USERNAME_RE = /^[a-z0-9](?:[a-z0-9_-]{1,28}[a-z0-9])$/

type Step = "email" | "otp" | "name" | "username" | "phone" | "done"

interface ChallengeResponse {
  challenge?: string
  registered?: boolean
  detail?: string
}

interface VerifyResponse {
  token?: string
  email?: string
  expires_in?: number
  registered?: boolean
  detail?: string
}

interface Props {
  moduleName: string
  onContinue: () => void
}

function messageFrom(data: { detail?: string }, fallback: string) {
  return typeof data?.detail === "string" ? data.detail : fallback
}

export function AssessmentBreak({ moduleName, onContinue }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(BREAK_SECONDS)
  const [step, setStep] = useState<Step>("email")
  const [completed, setCompleted] = useState(false)
  const [email, setEmail] = useState("")
  const [challenge, setChallenge] = useState("")
  const [otp, setOtp] = useState("")
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [mobile, setMobile] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [resendIn, setResendIn] = useState(0)
  const [pendingSession, setPendingSession] = useState<Session | null>(null)
  const [returning, setReturning] = useState(false)

  useEffect(() => {
    const session = loadSession()
    if (session) {
      setEmail(session.email)
      setReturning(true)
      setCompleted(true)
      setStep("done")
    }
    const id = window.setInterval(() => setSecondsLeft((current) => (current > 0 ? current - 1 : 0)), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (resendIn <= 0) return
    const id = window.setInterval(() => setResendIn((current) => Math.max(0, current - 1)), 1000)
    return () => window.clearInterval(id)
  }, [resendIn])

  async function requestCode(targetEmail: string) {
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail }),
      })
      const data = (await res.json().catch(() => ({}))) as ChallengeResponse
      if (!res.ok || !data?.challenge) {
        throw new Error(messageFrom(data, "Could not send a code. Please try again."))
      }
      setChallenge(data.challenge)
      setOtp("")
      setStep("otp")
      setResendIn(RESEND_SECONDS)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send a code.")
    } finally {
      setBusy(false)
    }
  }

  function handleEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = email.trim()
    if (!value || !value.includes("@")) {
      setError("Enter a valid email address.")
      return
    }
    setEmail(value)
    void requestCode(value)
  }

  async function handleOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (otp.trim().length < 4) return
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim(), challenge }),
      })
      const data = (await res.json().catch(() => ({}))) as VerifyResponse
      if (!res.ok || !data?.token) {
        throw new Error(messageFrom(data, "That code did not work. Please try again."))
      }
      const nextEmail = data.email || email.trim()
      const next: Session = {
        email: nextEmail,
        token: data.token,
        createdAt: Date.now(),
        expiresAt: Date.now() + (Number(data.expires_in) || 30 * 24 * 60 * 60) * 1000,
      }
      setEmail(nextEmail)
      if (data.registered) {
        saveSession(next)
        setReturning(true)
        setCompleted(true)
        setStep("done")
        return
      }
      setPendingSession(next)
      setStep("name")
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code did not work.")
    } finally {
      setBusy(false)
    }
  }

  function handleName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) {
      setError("Enter your name.")
      return
    }
    setError("")
    setStep("username")
  }

  function handleUsername(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = username.trim().toLowerCase()
    if (!USERNAME_RE.test(value)) {
      setError("Use 3-30 lowercase letters, numbers, hyphens or underscores, starting and ending with a letter or number.")
      return
    }
    setUsername(value)
    setError("")
    setStep("phone")
  }

  async function handlePhone(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = mobile.trim()
    if (value.length < 7) {
      setError("Enter a valid phone number.")
      return
    }
    setBusy(true)
    setError("")
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: name.trim(),
          username: username.trim(),
          mobile: value,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const detail = messageFrom(data, "Could not create your account.")
        if (/username/i.test(detail)) {
          setStep("username")
          setError(detail)
          return
        }
        throw new Error(detail)
      }
      if (pendingSession) saveSession(pendingSession)
      setCompleted(true)
      setStep("done")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account.")
    } finally {
      setBusy(false)
    }
  }

  const stepIndex = step === "otp" ? 1 : step === "name" ? 2 : step === "username" ? 3 : step === "phone" ? 4 : step === "done" ? 5 : 0
  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const progress = secondsLeft / BREAK_SECONDS

  return (
    <div className="fixed inset-0 z-50 overflow-x-hidden overflow-y-auto overscroll-contain bg-foreground text-background">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-40" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-20 size-[22rem] opacity-60 md:-right-32 md:-top-24 md:size-[34rem]">
        <MorphBlob seed={41} duration={3.2} className="size-full" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 size-[20rem] opacity-40 md:-bottom-40 md:-left-32 md:size-[30rem]">
        <MorphBlob seed={77} duration={4} fill="none" stroke="var(--accent)" className="size-full" />
      </div>

      <div className="relative mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-8 px-5 py-8 sm:px-6 md:gap-10 md:py-12 lg:grid lg:max-w-6xl lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-10 lg:px-8 lg:py-16">
        <section className="flex min-w-0 flex-col gap-5 sm:gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-background/10 px-3 py-1 text-xs font-medium text-background/80">
            <Coffee className="size-3.5" aria-hidden="true" />
            Mandatory break
          </span>
          <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-6xl">
            Take a breather.
          </h1>
          <p className="max-w-md text-pretty text-sm leading-relaxed text-background/70 sm:text-base md:text-lg">
            You have finished the first 15 questions of {moduleName}. Your answers are saved in this browser. Enter your email to keep
            them — new here? We&apos;ll set up your account. Already registered? We&apos;ll sign you in.
          </p>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="relative flex size-36 shrink-0 items-center justify-center sm:size-40">
              <svg viewBox="0 0 128 128" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
                <circle cx="64" cy="64" r={radius} fill="none" stroke="currentColor" strokeWidth="6" className="text-background/15" />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                  className="transition-[stroke-dashoffset] duration-1000 ease-linear"
                />
              </svg>
              <div className="text-center">
                <p className="text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">
                  {minutes}:{String(seconds).padStart(2, "0")}
                </p>
                <p className="text-xs text-background/60">{secondsLeft > 0 ? "left in your break" : "break complete"}</p>
              </div>
            </div>
            <p className="max-w-none text-sm leading-relaxed text-background/60 sm:max-w-40">
              Breathe slowly. You will pick up right after the break.
            </p>
          </div>

          <p className="flex items-start gap-2 text-xs text-background/50">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
            Private and encrypted. Your data is never sold or shared.
          </p>
        </section>

        <section className="w-full min-w-0 rounded-3xl bg-card p-5 text-foreground shadow-[0_30px_100px_-40px_rgba(0,0,0,0.6)] sm:p-6 lg:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {completed ? (returning ? "Signed in" : "Account created") : "Save your progress"}
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
                {completed
                  ? returning
                    ? "Welcome back"
                    : "You are all set"
                  : step === "email"
                    ? "Log in or sign up"
                    : step === "otp"
                      ? "Confirm your email"
                      : "Create your account"}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i < stepIndex ? "w-6 bg-primary" : i === stepIndex ? "w-6 bg-primary/50" : "w-3 bg-muted",
                  )}
                />
              ))}
            </div>
          </div>

          <div className="mt-6">
            <AnimatePresence mode="wait" initial={false}>
              {step === "email" && (
                <motion.form
                  key="email"
                  onSubmit={handleEmail}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-3"
                >
                  <label htmlFor="break-email" className="text-sm font-medium">
                    Email address
                  </label>
                  <Field icon={<Mail className="size-4" />}>
                    <input
                      id="break-email"
                      type="email"
                      required
                      autoFocus
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-w-0 bg-transparent py-3 pl-4 pr-4 text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </Field>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    New here? We&apos;ll set up your account. Already registered? We&apos;ll email you a code and sign you in.
                  </p>
                  <SubmitButton busy={busy} label="Continue with email" busyLabel="Sending..." />
                </motion.form>
              )}

              {step === "otp" && (
                <motion.form
                  key="otp"
                  onSubmit={handleOtp}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-3"
                >
                  <label htmlFor="break-otp" className="break-words text-sm font-medium">
                    Enter the code sent to {email}
                  </label>
                  <Field icon={<KeyRound className="size-4" />}>
                    <input
                      id="break-otp"
                      type="text"
                      required
                      autoFocus
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]*"
                      maxLength={6}
                      value={otp}
                      onChange={(event) => setOtp(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                      placeholder="000000"
                      className="w-full min-w-0 bg-transparent py-3 pl-4 pr-4 text-lg tracking-[0.4em] outline-none placeholder:text-muted-foreground"
                    />
                  </Field>
                  <SubmitButton busy={busy} label="Verify code" busyLabel="Verifying..." disabled={otp.length < 4} />
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("email")
                        setError("")
                      }}
                      className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Change email
                    </button>
                    <button
                      type="button"
                      disabled={busy || resendIn > 0}
                      onClick={() => void requestCode(email.trim())}
                      className="inline-flex items-center gap-1.5 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-60"
                    >
                      <RotateCw className="size-3.5" aria-hidden="true" />
                      {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                    </button>
                  </div>
                </motion.form>
              )}

              {step === "name" && (
                <motion.form
                  key="name"
                  onSubmit={handleName}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-3"
                >
                  <label htmlFor="break-name" className="text-sm font-medium">
                    Your name
                  </label>
                  <Field icon={<User className="size-4" />}>
                    <input
                      id="break-name"
                      type="text"
                      required
                      autoFocus
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your full name"
                      className="w-full min-w-0 bg-transparent py-3 pl-4 pr-4 text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </Field>
                  <SubmitButton busy={false} label="Continue" />
                </motion.form>
              )}

              {step === "username" && (
                <motion.form
                  key="username"
                  onSubmit={handleUsername}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-3"
                >
                  <label htmlFor="break-username" className="text-sm font-medium">
                    Choose a username
                  </label>
                  <Field icon={<AtSign className="size-4" />}>
                    <input
                      id="break-username"
                      type="text"
                      required
                      autoFocus
                      autoComplete="username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
                      placeholder="your-name"
                      className="w-full min-w-0 bg-transparent py-3 pl-4 pr-4 text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </Field>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    3-30 lowercase letters, numbers, hyphens or underscores. This becomes your public link at /u/{username || "your-name"}.
                  </p>
                  <SubmitButton busy={false} label="Continue" />
                </motion.form>
              )}

              {step === "phone" && (
                <motion.form
                  key="phone"
                  onSubmit={handlePhone}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-3"
                >
                  <label htmlFor="break-phone" className="text-sm font-medium">
                    Phone number
                  </label>
                  <Field icon={<Phone className="size-4" />}>
                    <input
                      id="break-phone"
                      type="tel"
                      required
                      autoFocus
                      autoComplete="tel"
                      value={mobile}
                      onChange={(event) => setMobile(event.target.value)}
                      placeholder="Your mobile number"
                      className="w-full min-w-0 bg-transparent py-3 pl-4 pr-4 text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </Field>
                  <SubmitButton busy={busy} label="Create account" busyLabel="Creating..." />
                </motion.form>
              )}

              {step === "done" && (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Check className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{name ? `Welcome, ${name}` : returning ? "Welcome back" : "Welcome"}</p>
                      <p className="truncate text-sm text-muted-foreground">{username ? `@${username}` : email}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {returning
                      ? "You are signed in. Your progress is saved to your account. Continue whenever you are ready to finish the remaining questions."
                      : "Your responses are now linked to your account. Continue whenever you are ready to finish the remaining questions."}
                  </p>
                  <button
                    type="button"
                    onClick={onContinue}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5"
                  >
                    Continue to question 16
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {!completed && (
            <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              Logging in or signing up takes less than a minute and keeps every report you unlock in one place.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}

function Field({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border bg-background pl-4 focus-within:border-foreground/40">
      <span className="text-muted-foreground" aria-hidden="true">
        {icon}
      </span>
      {children}
    </div>
  )
}

function SubmitButton({ busy, label, busyLabel, disabled }: { busy: boolean; label: string; busyLabel?: string; disabled?: boolean }) {
  const activeLabel = busy ? busyLabel || label : label
  return (
    <button
      type="submit"
      disabled={busy || disabled}
      className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {activeLabel}
      {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
    </button>
  )
}
