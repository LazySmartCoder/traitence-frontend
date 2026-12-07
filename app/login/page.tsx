import type { Metadata } from "next"
import { SessionGate } from "@/components/auth/session-gate"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your Traitence account to see your reports and progress.",
  robots: { index: false },
}

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:py-16">
        <div className="flex max-w-2xl flex-col gap-3">
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">Welcome back</h1>
          <p className="text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            Sign in with the email you used when you created your account. We will send a one-time code.
          </p>
        </div>
        <SessionGate requireRegistered redirectTo="/you" />
      </main>
      <SiteFooter />
    </>
  )
}
