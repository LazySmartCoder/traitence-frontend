import type { Metadata } from "next"
import { SessionGate } from "@/components/auth/session-gate"
import { ManageSubscription } from "@/components/subscription/manage-subscription"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Manage subscription",
  robots: { index: false },
}

export default function ManageSubscriptionPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-5 pt-2 pb-8 md:pt-4 md:pb-10">
        <SessionGate>
          <ManageSubscription />
        </SessionGate>
      </main>
      <SiteFooter />
    </>
  )
}
