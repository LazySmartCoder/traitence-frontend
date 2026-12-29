import Link from "next/link"
import type { Metadata } from "next"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for could not be found. Explore Traitence assessments, articles, and TraitenceAI.",
  robots: { index: false, follow: true },
}

const links = [
  { href: "/", label: "Homepage", description: "Back to the Traitence home page." },
  { href: "/assessments", label: "Assessments", description: "Explore 50+ free self-discovery assessments." },
  { href: "/ai", label: "TraitenceAI", description: "Chat with your personal AI guide." },
  { href: "/articles", label: "Articles", description: "Guided deep dives into mental growth." },
  { href: "/reviews", label: "Reviews", description: "See what professionals say about Traitence." },
]

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-4xl flex-col gap-10 px-5 pt-8 pb-20 md:pt-10 md:pb-28">
        <div className="flex max-w-2xl flex-col gap-4">
          <p className="text-sm font-medium text-primary">404 error</p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">Page not found</h1>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            The page you were looking for doesn&apos;t exist or may have been moved. Use the links below to get back on track.
          </p>
        </div>
        <nav aria-label="Helpful links" className="grid gap-3 sm:grid-cols-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group rounded-3xl border border-border/70 bg-card/60 p-5 transition-colors hover:border-border hover:bg-card"
            >
              <span className="block text-base font-semibold text-foreground">{link.label}</span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{link.description}</span>
            </Link>
          ))}
        </nav>
      </main>
      <SiteFooter />
    </>
  )
}
