import type { Metadata } from "next"
import { AiExperience } from "@/components/ai/ai-experience"

export const metadata: Metadata = {
  title: "TraitenceAI",
  description: "Chat with TraitenceAI — your personal guide to understanding yourself.",
}

export default function AiPage() {
  return (
    <main className="h-dvh w-full overflow-hidden bg-background">
      <AiExperience />
    </main>
  )
}
