import type { Metadata } from "next"
import { SessionGate } from "@/components/auth/session-gate"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your Traitence account to see your reports and progress.",
  robots: { index: false },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams
  const next = Array.isArray(params.next) ? params.next[0] : params.next
  const redirectTo = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/you"

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col px-5 pt-0 pb-4 md:pt-2 md:pb-6">
        <SessionGate allowSignup redirectTo={redirectTo} />
      </main>
      <SiteFooter />
    </>
  )
}
