import type { Metadata } from "next"
import { SubscriptionCheckout } from "@/components/checkout/subscription-checkout"
import { SiteFooter, SiteHeader } from "@/components/site-header"

const DESCRIPTION =
  "Unlock Traitence Plus for ₹99 per month. Get every assessment and full report, TraitenceAI guidance, question-by-question meaning, unlimited retakes, progress tracking and shareable results. Cancel anytime."

export const metadata: Metadata = {
  title: "Subscription",
  description: DESCRIPTION,
  keywords: [
    "Traitence Plus",
    "Traitence subscription",
    "TraitenceAI subscription",
    "self-discovery subscription",
    "personality assessment subscription",
    "AI self-discovery guide",
    "unlimited assessments",
    "full assessment reports",
    "personal growth membership",
    "subscription for self-awareness",
  ],
  alternates: { canonical: "/subscription" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "Subscription | Traitence",
    description: DESCRIPTION,
    url: "/subscription",
    images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Subscription | Traitence",
    description: "Unlock Traitence Plus - every assessment, full report and TraitenceAI guidance for ₹99 per month.",
    images: ["/assets/Logo/LogoCircle.png"],
  },
  robots: { index: true, follow: true },
}

export default function SubscriptionPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <SubscriptionCheckout />
      </main>
      <SiteFooter />
    </>
  )
}
