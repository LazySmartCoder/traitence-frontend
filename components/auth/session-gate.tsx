"use client"

import { motion } from "motion/react"
import { ArrowRight, AtSign, KeyRound, Loader2, Mail, Phone, RotateCw, ShieldCheck, UserRound } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { apiFetch } from "@/lib/api-client"
import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

const RESEND_SECONDS = 30
const USERNAME_RE = /^[a-z0-9](?:[a-z0-9_-]{1,28}[a-z0-9])$/

interface ChallengeResponse {
  challenge?: string
  expires_in?: number
  registered?: boolean
  detail?: string
}

interface VerifyResponse {
  authenticated?: boolean
  email?: string
  expires_in?: number
  registered?: boolean
  detail?: string
}

function messageFrom(data: { detail?: string }, fallback: string) {
  return typeof data?.detail === "string" ? data.detail : fallback
}

interface SessionGateProps {
  children?: ReactNode
  redirectTo?: string
  requireRegistered?: boolean
  allowSignup?: boolean
  containerClassName?: string
}

export function SessionGate({
  children,
  redirectTo,
  requireRegistered = false,
  allowSignup = false,
  containerClassName = "max-w-md",
}: SessionGateProps) {
  const router = useRouter()
  const { user, loading: authLoading, refresh, logout } = useAuth()
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [step, setStep] = useState<"email" | "otp" | "name" | "username" | "phone">("email")
  const [email, setEmail] = useState("")
  const [challenge, setChallenge] = useState("")
  const [otp, setOtp] = useState("")
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [mobile, setMobile] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [resendIn, setResendIn] = useState(0)
  const [registered, setRegistered] = useState<boolean | null>(null)
  const completingProfile = step === "name" || step === "username" || step === "phone"
  const signupFlow = allowSignup && mode === "signup"

  useEffect(() => {
    if (user && redirectTo && !completingProfile) router.replace(redirectTo)
  }, [user, redirectTo, router, completingProfile])

  useEffect(() => {
    if (resendIn <= 0) return
    const id = window.setInterval(() => setResendIn((current) => Math.max(0, current - 1)), 1000)
    return () => window.clearInterval(id)
  }, [resendIn])

  async function requestCode(targetEmail: string) {
    setBusy(true)
    setError("")
    setRegistered(null)
    try {
      const res = await apiFetch("/auth/request-otp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail }),
      })
      const data = (await res.json().catch(() => ({}))) as ChallengeResponse
      if (!res.ok || !data?.challenge) {
        throw new Error(messageFrom(data, "Could not generate a code. Please try again."))
      }
      const isRegistered = data.registered ?? null
      setRegistered(isRegistered)
      if (requireRegistered && !allowSignup && isRegistered === false) {
        setError("No account found for this email. Create one by taking an assessment.")
        return
      }
      if (signupFlow && isRegistered === true) {
        setError("An account with this email already exists. Log in instead.")
        return
      }
      setChallenge(data.challenge)
      setOtp("")
      setStep("otp")
      setResendIn(RESEND_SECONDS)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate a code.")
    } finally {
      setBusy(false)
    }
  }

  function handleEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = email.trim()
    if (!value) return
    setEmail(value)
    void requestCode(value)
  }

  async function handleOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (otp.trim().length < 4) return
    setBusy(true)
    setError("")
    try {
      const res = await apiFetch("/auth/verify-otp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim(), challenge }),
      })
      const data = (await res.json().catch(() => ({}))) as VerifyResponse
      if (!res.ok) {
        throw new Error(messageFrom(data, "That code did not work. Please try again."))
      }
      const isRegistered = data.registered ?? registered
      if (requireRegistered && !allowSignup && isRegistered === false) {
        await logout()
        setRegistered(false)
        setError("No account found for this email. Create one by taking an assessment.")
        return
      }
      if (signupFlow && isRegistered === true) {
        await logout()
        setStep("email")
        setOtp("")
        setChallenge("")
        setError("An account with this email already exists. Log in instead.")
        return
      }
      if ((signupFlow || (allowSignup && !isRegistered))) {
        setStep("name")
        await refresh()
        return
      }
      await refresh()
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
      const res = await apiFetch("/profile/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: name.trim(), username: username.trim(), mobile: value }),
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
      setStep("email")
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account.")
    } finally {
      setBusy(false)
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">Checking your session...</span>
      </div>
    )
  }

  if (user && !completingProfile) {
    if (redirectTo) return null
    return <>{children}</>
  }

  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-40" />
      <div className={cn("relative mx-auto flex w-full flex-col justify-start px-5 pt-1 pb-2 md:pt-2 md:pb-4", containerClassName)}>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-border/70 bg-card px-7 py-5 shadow-sm md:px-9 md:py-7"
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
              {step === "email" ? <UserRound className="size-5" aria-hidden="true" /> : <KeyRound className="size-5" aria-hidden="true" />}
            </span>
            <h1 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
              {step === "email"
                ? signupFlow
                  ? "Create your account"
                  : "Welcome back!!"
                : step === "otp"
                  ? "Verify your email"
                  : step === "name"
                    ? "Complete your profile"
                    : step === "username"
                      ? "Choose a username"
                      : "Add your phone number"}
            </h1>
            <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
              {step === "email"
                ? signupFlow
                  ? "Enter your email to get started. We'll send a code to verify it."
                  : "Enter your email to continue, and we'll send a code to sign you in."
                : step === "otp"
                  ? <>We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>. It expires in 5 minutes.</>
                  : step === "name"
                    ? "Let's start with the name you'd like to use on your profile."
                    : step === "username"
                      ? "Choose a username for your personal Traitence profile."
                      : "Add a phone number to finish setting up your account."}
            </p>
          </div>

          <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            {step === "email" ? (
              <form onSubmit={handleEmail} className="mt-7 flex flex-col gap-3">
                <label htmlFor="session-email" className="text-sm font-medium">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="session-email"
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {busy ? "Sending..." : "Continue with email"}
                  {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
                </button>
                {allowSignup && (
                  <p className="pt-2 text-center text-sm text-muted-foreground">
                    {signupFlow ? (
                      <>
                        Already have an account?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setMode("login")
                            setError("")
                          }}
                          className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                          Log in
                        </button>
                      </>
                    ) : (
                      <>
                        Don&apos;t have an account?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setMode("signup")
                            setError("")
                          }}
                          className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                          Create account
                        </button>
                      </>
                    )}
                  </p>
                )}
              </form>
            ) : step === "otp" ? (
              <form onSubmit={handleOtp} className="mt-7 flex flex-col gap-3">
                <label htmlFor="session-otp" className="text-sm font-medium">
                  Verification code
                </label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="session-otp"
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
                    className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-5 text-center text-lg tracking-[0.4em] outline-none transition-colors placeholder:tracking-[0.4em] placeholder:text-muted-foreground focus:border-foreground/40"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy || otp.length < 4}
                  className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {busy ? "Verifying…" : "Verify & continue"}
                  {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
                </button>

                <div className="mt-2 flex items-center justify-between text-sm">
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
                    className="inline-flex items-center gap-1.5 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RotateCw className="size-3.5" aria-hidden="true" />
                    {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                  </button>
                </div>

                <p className="mt-1 rounded-2xl bg-muted/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                  Didn&apos;t get it? Check your spam folder first, then resend once the timer runs out.
                </p>
              </form>
            ) : step === "name" ? (
              <form onSubmit={handleName} className="mt-7 flex flex-col gap-3">
                <label htmlFor="session-name" className="text-sm font-medium">Your name</label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="session-name"
                    type="text"
                    required
                    autoFocus
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
                  />
                </div>
                <button type="submit" className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5">
                  Continue <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </form>
            ) : step === "username" ? (
              <form onSubmit={handleUsername} className="mt-7 flex flex-col gap-3">
                <label htmlFor="session-username" className="text-sm font-medium">Choose a username</label>
                <div className="relative">
                  <AtSign className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="session-username"
                    type="text"
                    required
                    autoFocus
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
                    placeholder="your-name"
                    className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
                  />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">3-30 lowercase letters, numbers, hyphens or underscores.</p>
                <button type="submit" className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5">
                  Continue <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <form onSubmit={handlePhone} className="mt-7 flex flex-col gap-3">
                <label htmlFor="session-phone" className="text-sm font-medium">Phone number</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="session-phone"
                    type="tel"
                    required
                    autoFocus
                    autoComplete="tel"
                    value={mobile}
                    onChange={(event) => setMobile(event.target.value)}
                    placeholder="Your mobile number"
                    className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
                  />
                </div>
                <button type="submit" disabled={busy} className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60">
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {busy ? "Creating account…" : "Create account & continue"}
                  {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
                </button>
              </form>
            )}
          </motion.div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          )}

          {requireRegistered && !allowSignup && registered === false && (
            <Link
              href="/assessments"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Take an assessment to create your account
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
            Private &amp; encrypted. Never sold or shared.
          </div>
        </motion.div>
      </div>
    </div>
  )
}
