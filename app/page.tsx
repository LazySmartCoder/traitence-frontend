import type { Metadata } from "next"
import dynamic from "next/dynamic"
import { Hero } from "@/components/home/hero"
import { SiteFooter, SiteHeader } from "@/components/site-header"

const Pipeline = dynamic(() => import("@/components/home/pipeline").then((m) => m.Pipeline))
const Mission = dynamic(() => import("@/components/home/mission").then((m) => m.Mission))
const HowItWorks = dynamic(() => import("@/components/home/how-it-works").then((m) => m.HowItWorks))
const WhyTrustUs = dynamic(() => import("@/components/home/why-trust-us").then((m) => m.WhyTrustUs))
const Testimonials = dynamic(() => import("@/components/home/testimonials").then((m) => m.Testimonials))
const CategoryStrip = dynamic(() => import("@/components/home/category-strip").then((m) => m.CategoryStrip))
const AiSandbox = dynamic(() => import("@/components/home/ai-sandbox").then((m) => m.AiSandbox))

export const metadata: Metadata = {
  title: { absolute: "Traitence | Decode Yourself" },
  description:
    "Traitence is a free self-discovery platform that helps you decode yourself. Take 20 research-informed assessments across intelligence, personality, psychology, behaviour and mental strength to understand how you think, feel, decide, connect and grow. Get clear, plain-language reports you can share on your résumé or LinkedIn — and let TraitenceAI guide your next step.",
  keywords: [
    "Traitence",
    "decode yourself",
    "self-discovery assessments",
    "free personality test",
    "free IQ test",
    "emotional intelligence test",
    "research-informed assessments",
    "intelligence test online",
    "personality assessment",
    "psychological profile",
    "behavioural assessment",
    "mental strength test",
    "cognitive ability test",
    "big five personality test",
    "self-awareness tools",
    "personal growth platform",
    "strengths finder",
    "online psychology tests",
    "TraitenceAI",
    "career and life orientation",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "Traitence | Decode Yourself",
    description:
      "Free, research-informed self-discovery assessments across intelligence, personality, psychology, behaviour and mental strength. Understand how you think, feel, decide, connect and grow — then share your strengths.",
    url: "/",
    images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Traitence | Decode Yourself",
    description:
      "Free, research-informed self-discovery assessments across intelligence, personality, psychology, behaviour and mental strength.",
    images: ["/assets/Logo/LogoCircle.png"],
  },
  robots: { index: true, follow: true },
}

export default function HomePage() {
  return (
    <>
      <SiteHeader revealOnHeroScroll />
      <main>
        <Hero />
        <Mission />
        <Pipeline />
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
