import type { Metadata } from "next"
import dynamic from "next/dynamic"
import { HowItWorks } from "@/components/home/how-it-works"
import { SiteFooter, SiteHeader } from "@/components/site-header"

const WhyTrustUs = dynamic(() => import("@/components/home/why-trust-us").then((m) => m.WhyTrustUs))
const Testimonials = dynamic(() => import("@/components/home/testimonials").then((m) => m.Testimonials))
const CategoryStrip = dynamic(() => import("@/components/home/category-strip").then((m) => m.CategoryStrip))
const AiSandbox = dynamic(() => import("@/components/home/ai-sandbox").then((m) => m.AiSandbox))

export const metadata: Metadata = {
  title: "About",
  description:
    "Explore the five Traitence lenses — intelligence, personality, psychology, behaviour, and mental strength — and what each reveals about you.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "About | Traitence",
    description:
      "Five perspectives, each answering a different personal question — together, a clearer picture of you.",
    url: "/about",
    images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About | Traitence",
    description:
      "Five perspectives, each answering a different personal question — together, a clearer picture of you.",
    images: ["/assets/Logo/LogoCircle.png"],
  },
}

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <HowItWorks />
        <WhyTrustUs />
        <Testimonials />
        <CategoryStrip />
        <AiSandbox />
      </main>
      <SiteFooter />
    </>
  )
}
