import type { Metadata } from "next"
import { AiAccessGate } from "@/components/ai/ai-access-gate"
import { AiExperience } from "@/components/ai/ai-experience"
import { AiSandbox } from "@/components/home/ai-sandbox"
import { SiteFooter, SiteHeader } from "@/components/site-header"

const TITLE = "TraitenceAI"
const DESCRIPTION =
  "Meet TraitenceAI, your personal AI guide to understanding yourself. Chat naturally about your results, strengths, goals and challenges, and get thoughtful, plain-language reflections grounded in your Traitence assessments. TraitenceAI is a supportive companion for self-reflection and growth — research-informed, private and always available."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "TraitenceAI",
    "AI self-discovery guide",
    "AI personality coach",
    "AI personal growth assistant",
    "AI wellbeing companion",
    "chat with AI about yourself",
    "AI self-reflection tool",
    "emotional intelligence AI",
    "AI career guidance",
    "AI strengths finder",
    "AI personal development",
    "AI self-awareness tool",
    "Traitence AI chat",
    "personal AI guide",
  ],
  alternates: { canonical: "/ai" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "TraitenceAI | Traitence",
    description: DESCRIPTION,
    url: "/ai",
    images: [{ url: "/assets/Logo/TraitenceAI.png", alt: "TraitenceAI logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TraitenceAI | Traitence",
    description:
      "Chat with TraitenceAI — your personal AI guide to understanding yourself, grounded in your Traitence assessments.",
    images: ["/assets/Logo/TraitenceAI.png"],
  },
  robots: { index: true, follow: true },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "TraitenceAI",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Web",
  url: "https://traitence.me/ai",
  image: "https://traitence.me/assets/Logo/TraitenceAI.png",
  description: DESCRIPTION,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@type": "Organization", name: "Traitence", url: "https://traitence.me" },
}

function AiMarketingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <AiSandbox ctaHref="/login?next=/ai" ctaLabel="Log in to try TraitenceAI" />

        <section aria-labelledby="ai-features-title" className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="ai-features-title" className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
              A personal AI guide, grounded in your results
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
              TraitenceAI connects the dots across your Traitence assessments so you get guidance that feels specific,
              practical, and easy to act on.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Grounded in your scores",
                body: "Answers are based on your assessment results and responses, not generic advice.",
              },
              {
                title: "Clear, real-life guidance",
                body: "Understand what your patterns mean for relationships, career direction, and personal growth.",
              },
              {
                title: "Private and supportive",
                body: "A calm space for self-reflection. Research-informed and not a clinical diagnosis.",
              },
            ].map((item) => (
              <article key={item.title} className="rounded-3xl border border-border/70 bg-card/60 p-6">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}

export default function AiPage() {
  return (
    <AiAccessGate fallback={<AiMarketingPage />}>
      <main className="h-dvh w-full overflow-hidden bg-background">
        <AiExperience />
      </main>
    </AiAccessGate>
  )
}
