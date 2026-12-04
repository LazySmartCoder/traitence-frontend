import type { Metadata } from "next"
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
        <div className="flex max-w-2xl flex-col gap-4">
          <h1 className="text-balance text-5xl font-semibold tracking-tight md:text-6xl">Your profile</h1>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            Every report you&apos;ve unlocked and every assessment you&apos;ve started. Stored only in this browser.
          </p>
        </div>
        <ProfileView />
      </main>
      <SiteFooter />
    </>
  )
}
