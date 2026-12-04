import Link from "next/link"
import { Logo } from "./logo"

const links = [
  { href: "/assessments", label: "Assessments" },
  { href: "/#how", label: "How it works", desktopOnly: true },
  { href: "/you", label: "Your profile" },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-card hover:text-foreground ${
                l.desktopOnly ? "hidden md:inline-flex" : "inline-flex"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/assessments/big-five"
            className="ml-1 hidden rounded-full bg-foreground px-4 py-2 font-medium text-background transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Start free
          </Link>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <Logo />
        <p className="max-w-md text-pretty leading-relaxed">
          Traitence assessments are research-informed tools for reflection and growth. They are not clinical diagnoses.
          If you are struggling, please reach out to a qualified professional.
        </p>
        <p>© {new Date().getFullYear()} Traitence</p>
      </div>
    </footer>
  )
}
