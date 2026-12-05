import { Logo } from "./logo"
import { ExploreLink } from "./explore-link"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <ExploreLink className="inline-flex rounded-full bg-foreground px-4 py-2 font-medium text-background transition-transform hover:-translate-y-0.5">
            Let&apos;s Begin
          </ExploreLink>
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
