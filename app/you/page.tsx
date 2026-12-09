import type { Metadata } from "next"
import { SessionGate } from "@/components/auth/session-gate"
import { ProfileView } from "@/components/profile-view"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Your profile",
  description: "All your Traitence assessments, reports and progress in one place.",
  robots: { index: false },
}

export default function YouPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-12 md:py-20">
        <SessionGate>
          <ProfileView />
        </SessionGate>
      </main>
      <SiteFooter />
    </>
  )
}
