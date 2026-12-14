import type { Metadata } from "next"
import { AllReviews } from "@/components/home/testimonials"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Reviews",
  description:
    "Read what students and working professionals say about Traitence — IQ assessments, TraitenceAI, personality reports and certificates that help them understand and share their strengths.",
  alternates: { canonical: "/reviews" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "Reviews | Traitence",
    description:
      "Students and working professionals on how Traitence helped them understand their thinking, personality and strengths — and share their results with confidence.",
    url: "/reviews",
    images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Reviews | Traitence",
    description:
      "Students and working professionals on how Traitence helped them understand their thinking, personality and strengths — and share their results with confidence.",
    images: ["/assets/Logo/LogoCircle.png"],
  },
}

export default function ReviewsPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <AllReviews />
      </main>
      <SiteFooter />
    </>
  )
}
