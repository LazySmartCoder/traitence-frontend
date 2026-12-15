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
        <SessionGate allowSignup redirectTo="/you" raiseForm />
      </main>
      <SiteFooter />
    </>
  )
}
