import type { Metadata } from "next"
import { AllReviews } from "@/components/home/testimonials"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Reviews",
  description:
    "Read what psychologists, career coaches, talent leaders and people-analytics experts say about Traitence — a research-informed way to understand how you think, feel and grow.",
  alternates: { canonical: "/reviews" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "Reviews | Traitence",
    description:
      "Psychologists, coaches and talent leaders on where Traitence helps — and where it stays deliberately quiet.",
    url: "/reviews",
    images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Reviews | Traitence",
    description:
      "Psychologists, coaches and talent leaders on where Traitence helps — and where it stays deliberately quiet.",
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
