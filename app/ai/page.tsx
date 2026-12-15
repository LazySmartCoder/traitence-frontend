import type { Metadata } from "next"
import { AiAccessGate } from "@/components/ai/ai-access-gate"
import { AiExperience } from "@/components/ai/ai-experience"

const DESCRIPTION =
  "Meet TraitenceAI, your personal AI guide to understanding yourself. Chat naturally about your results, strengths, goals and challenges, and get thoughtful, plain-language reflections grounded in your Traitence assessments. TraitenceAI is a supportive companion for self-reflection and growth — research-informed, private and always available."

export const metadata: Metadata = {
  title: "TraitenceAI",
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
    "AI mental health support",
    "AI career guidance",
    "AI strengths finder",
    "AI personal development",
    "AI journaling companion",
    "conversational self-discovery",
    "AI psychology assistant",
    "AI coaching chat",
    "AI self-awareness tool",
    "AI growth mindset",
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

export default function AiPage() {
  return (
    <AiAccessGate>
      <main className="h-dvh w-full overflow-hidden bg-background">
        <AiExperience />
      </main>
    </AiAccessGate>
  )
}
