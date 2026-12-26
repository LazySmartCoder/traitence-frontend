import type { Metadata } from "next"
import { SiteFooter, SiteHeader } from "@/components/site-header"

const DESCRIPTION =
  "Read the Traitence terms and conditions covering fair use of our assessments, reports and TraitenceAI, your account responsibilities, payments, content and intellectual property, privacy and how we update the service. Traitence provides research-informed tools for reflection and growth — not clinical diagnoses or professional advice."

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: DESCRIPTION,
  keywords: [
    "Traitence terms",
    "terms and conditions",
    "Traitence legal",
    "user agreement",
    "Traitence account terms",
    "Traitence payments",
    "Traitence privacy",
    "intellectual property",
    "Traitence disclaimer",
    "research-informed assessments disclaimer",
    "not professional advice",
    "Traitence policies",
    "service terms",
    "Traitence usage terms",
    "Traitence legal information",
    "terms of service",
    "Traitence conditions",
    "user responsibilities",
    "Traitence compliance",
    "assessment disclaimer",
  ],
  alternates: { canonical: "/tac" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "Terms and Conditions | Traitence",
    description: DESCRIPTION,
    url: "/tac",
    images: [{ url: "/assets/Logo/LogoCircle.png", alt: "Traitence logo" }],
  },
  twitter: {
    card: "summary",
    title: "Terms and Conditions | Traitence",
    description:
      "The terms and conditions for using Traitence assessments, reports and TraitenceAI.",
  },
  robots: { index: true, follow: true },
}

const SECTIONS = [
  {
    title: "1. Not professional advice",
    body: "Traitence assessments, reports and TraitenceAI are research-informed tools for reflection and personal growth. They are not clinical diagnoses, medical advice, or a substitute for professional care. If you are struggling, please reach out to a qualified professional.",
  },
  {
    title: "2. Your account",
    body: "You are responsible for the information you provide and for keeping your account secure. You agree to use Traitence lawfully and not to misuse, disrupt, or attempt to copy or reverse-engineer the service.",
  },
  {
    title: "3. Payments",
    body: "Some features may require payment. Prices and plans are shown at checkout. Unless required by applicable law, payments are non-refundable.",
  },
  {
    title: "4. Content and intellectual property",
    body: "The assessments, reports, design and written content on Traitence are owned by Traitence and provided for your personal use. You may share your own results, but you may not resell or redistribute the service.",
  },
  {
    title: "5. Privacy",
    body: "Your assessment answers and results are used to generate your reports and guidance. We handle your information to provide and improve the service.",
  },
  {
    title: "6. Changes",
    body: "We may update these terms and the service from time to time. Continued use of Traitence means you accept the updated terms.",
  },
  {
    title: "7. Contact",
    body: "If you have questions about these terms, please reach out using the contact details on the site.",
  },
]

export default function TermsAndConditionsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 pt-8 pb-16 md:pt-10 md:pb-24">
        <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">Terms and Conditions</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: December 2026</p>
        <div className="mt-10 flex flex-col gap-8">
          {SECTIONS.map((section) => (
            <section key={section.title} className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">{section.title}</h2>
              <p className="text-pretty leading-relaxed text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
