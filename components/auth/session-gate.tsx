"use client"

import { motion } from "motion/react"
import { ArrowRight, KeyRound, Loader2, Lock, Mail, RotateCw, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { saveEmail, saveSession, useHydrated, useSession, type Session } from "@/lib/store"

const RESEND_SECONDS = 30

interface ChallengeResponse {
  challenge?: string
  expires_in?: number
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

function messageFrom(data: { detail?: string }, fallback: string) {
  return typeof data?.detail === "string" ? data.detail : fallback
}

interface SessionGateProps {
  children?: ReactNode
  redirectTo?: string
  requireRegistered?: boolean
}

export function SessionGate({ children, redirectTo, requireRegistered = false }: SessionGateProps) {
  const router = useRouter()
  const hydrated = useHydrated()
  const stored = useSession()
  const session = useMemo<Session | null>(() => {
    if (!stored || !stored.email || !stored.token || stored.expiresAt <= Date.now()) return null
    return stored
  }, [stored])
  const [step, setStep] = useState<"email" | "otp">("email")
  const [email, setEmail] = useState("")
  const [challenge, setChallenge] = useState("")
  const [otp, setOtp] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [resendIn, setResendIn] = useState(0)
  const [registered, setRegistered] = useState<boolean | null>(null)

  useEffect(() => {
    if (session?.email) saveEmail(session.email)
  }, [session])

  useEffect(() => {
    if (session && redirectTo) router.replace(redirectTo)
  }, [session, redirectTo, router])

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
      const res = await fetch("/api/auth/request-otp", {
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
      if (requireRegistered && isRegistered === false) {
        setError("No account found for this email. Create one by taking an assessment.")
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
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim(), challenge }),
      })
      const data = (await res.json().catch(() => ({}))) as VerifyResponse
      if (!res.ok || !data?.token) {
        throw new Error(messageFrom(data, "That code did not work. Please try again."))
      }
      const isRegistered = data.registered ?? registered
      if (requireRegistered && isRegistered === false) {
        setRegistered(false)
        setError("No account found for this email. Create one by taking an assessment.")
        return
      }
      const next: Session = {
        email: data.email || email.trim(),
        token: data.token,
        createdAt: Date.now(),
        expiresAt: Date.now() + (Number(data.expires_in) || 30 * 24 * 60 * 60) * 1000,
      }
      saveSession(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code did not work.")
    } finally {
      setBusy(false)
    }
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">Checking your session...</span>
      </div>
    )
  }

  if (session) {
    if (redirectTo) return null
    return <>{children}</>
  }

  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative mx-auto flex min-h-[calc(100vh-12rem)] max-w-md flex-col justify-center px-5 py-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl border border-border bg-card p-7 shadow-[0_24px_80px_-40px_rgba(36,75,55,0.45)] md:p-9"
        >
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              <Lock className="size-3.5" aria-hidden="true" />
              Secure sign-in
            </span>
            <h1 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
              {step === "email" ? "Sign in to continue" : "Enter your code"}
            </h1>
            <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
              {step === "email"
                ? "We use your email to sign you in and save your results. No password needed."
                : (
                    <>
                      We sent a 6-digit code to{" "}
                      <span className="font-medium text-foreground">{email}</span>. It expires in 5 minutes.
                    </>
                  )}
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
                  className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {busy ? "Sending…" : "Continue"}
                  {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
                </button>
              </form>
            ) : (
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
            )}
          </motion.div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          )}

          {requireRegistered && registered === false && (
            <Link
              href="/#explore"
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
