"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Logo } from "./logo"
import { ExploreLink } from "./explore-link"
import { useAuth } from "@/lib/auth"

export function SiteHeader() {
  const router = useRouter()
  const { user, loading, logout } = useAuth()
  const signedIn = !loading && Boolean(user)

  async function handleLogout() {
    await logout()
    router.replace("/")
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-2 text-sm">
          {signedIn ? (
            <>
              <Link href="/you" className="rounded-full px-4 py-2 font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground">My Profile</Link>
              <Link href="/courses" className="rounded-full px-4 py-2 font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground">Courses</Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-full px-4 py-2 font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
              >
                Log out
              </button>
            </>
          ) : !loading ? (
            <Link href="/login" className="rounded-full px-4 py-2 font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground">Log in</Link>
          ) : null}
          <ExploreLink className="inline-flex rounded-full bg-foreground px-4 py-2 font-medium text-background transition-transform hover:-translate-y-0.5">
            Decode Me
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
        <p>Ac {new Date().getFullYear()} Traitence</p>
      </div>
    </footer>
  )
}
