"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { motion, useReducedMotion, type Variants } from "motion/react"
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  Info,
  LogIn,
  LogOut,
  MessageSquareQuote,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react"
import { Logo } from "./logo"
import { MenuToggleIcon } from "./menu-toggle-icon"
import { useAuth } from "@/lib/auth"

const rowClass =
  "group flex min-h-[60px] w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-border/70 bg-card/60 px-4 py-3 text-left transition-colors hover:border-border hover:bg-card active:scale-[0.99]"

function NavRow({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
        <Icon aria-hidden="true" size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{title}</span>
        <span className="block truncate text-[13px] text-muted-foreground">{description}</span>
      </span>
      <ArrowUpRight
        aria-hidden="true"
        size={18}
        className="shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </>
  )
}

export function SiteHeader({ revealOnHeroScroll = false }: { revealOnHeroScroll?: boolean }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading, logout } = useAuth()
  const signedIn = !loading && Boolean(user)
  const [menuOpen, setMenuOpen] = useState(false)
  const [heroVisible, setHeroVisible] = useState(true)
  const reduce = useReducedMotion()

  useEffect(() => {
    router.prefetch("/ai")
  }, [router])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!revealOnHeroScroll) {
      setHeroVisible(false)
      return
    }

    let raf = 0
    let hero: HTMLElement | null = null

    const update = () => {
      raf = 0
      if (!hero) hero = document.querySelector<HTMLElement>("[data-home-hero]")
      if (!hero) {
        setHeroVisible(false)
        return
      }
      const rect = hero.getBoundingClientRect()
      setHeroVisible(rect.bottom > 64)
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [pathname, revealOnHeroScroll])

  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [menuOpen])

  async function handleLogout() {
    await logout()
    setMenuOpen(false)
    router.replace("/")
    router.refresh()
  }

  function handleNavClick(href: string) {
    if (href === pathname) setMenuOpen(false)
  }

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "U"
    : "U"

  const listVariants: Variants = {
    closed: {},
    open: { transition: { staggerChildren: 0.06, delayChildren: 0.06 } },
  }

  const itemVariants: Variants = reduce
    ? { closed: { opacity: 0 }, open: { opacity: 1, transition: { duration: 0 } } }
    : {
        closed: { opacity: 0, y: 16 },
        open: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 420, damping: 32 } },
      }

  const hideHeader = revealOnHeroScroll && heroVisible && !menuOpen

  return (
    <>
      <header
        className={`${revealOnHeroScroll ? "fixed inset-x-0 top-0" : "sticky top-0"} z-[60] border-b border-border/70 bg-background/80 backdrop-blur-xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
          hideHeader ? "pointer-events-none -translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Logo />
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="group relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-card"
            >
              <MenuToggleIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </header>
      <div
        id="mobile-navigation"
        aria-label="Site navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={`fixed inset-0 z-50 flex flex-col overflow-hidden bg-background transition-opacity duration-300 ease-out motion-reduce:transition-none ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <motion.div
          data-lenis-prevent
          variants={listVariants}
          initial={false}
          animate={menuOpen ? "open" : "closed"}
          className="flex-1 overflow-y-auto overscroll-contain"
        >
          <div className="mx-auto flex w-full max-w-md flex-col gap-7 px-5 pb-[calc(env(safe-area-inset-bottom)+2.5rem)] pt-[calc(env(safe-area-inset-top)+5.5rem)]">
          <motion.div variants={itemVariants}>
            <Link
              href="/ai"
              prefetch
              onClick={() => handleNavClick("/ai")}
              className="group flex w-full items-center gap-4 rounded-3xl bg-primary px-5 py-5 text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary-foreground/10">
                <Image
                  src="/assets/Logo/TraitenceAI.png"
                  alt="TraitenceAI logo"
                  width={44}
                  height={44}
                  className="size-full object-cover"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-semibold">TraitenceAI</span>
                <span className="block text-sm text-primary-foreground/70">Your personal AI guide</span>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                size={20}
                className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col gap-2.5">
            <p className="px-1 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Explore</p>
            <Link href="/assessments" onClick={() => handleNavClick("/assessments")} className={rowClass}>
              <NavRow icon={Compass} title="Assessments" description="50+ free self-discovery tools" />
            </Link>
            <Link href="/about" onClick={() => handleNavClick("/about")} className={rowClass}>
              <NavRow icon={Info} title="About" description="How Traitence works and why to trust it" />
            </Link>
            <Link href="/articles" onClick={() => handleNavClick("/articles")} className={rowClass}>
              <NavRow icon={BookOpen} title="Articles" description="Guided deep dives" />
            </Link>
            <Link href="/reviews" onClick={() => handleNavClick("/reviews")} className={rowClass}>
              <NavRow icon={MessageSquareQuote} title="Reviews" description="What professionals say about us" />
            </Link>
            <a
              href="https://creators.traitence.me"
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
              className={rowClass}
            >
              <NavRow icon={Users} title="Creators" description="creators.traitence.me" />
            </a>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col gap-2.5">
            <p className="px-1 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {signedIn ? "Your account" : "Account"}
            </p>
            {signedIn && user ? (
              <>
                <Link href="/you" onClick={() => handleNavClick("/you")} className={rowClass}>
                  <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent text-sm font-semibold text-accent-foreground">
                    {user.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.avatar} alt={user.name ? `${user.name} profile photo` : "User profile photo"} className="size-full object-cover" />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{user.name}</span>
                    <span className="block truncate text-[13px] text-muted-foreground">
                      {user.username ? `@${user.username}` : user.email}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    size={18}
                    className="shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="group flex min-h-[52px] w-full cursor-pointer items-center gap-3.5 rounded-2xl px-4 py-3 text-left text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <LogOut aria-hidden="true" size={18} />
                  </span>
                  <span className="text-[15px] font-medium">Log out</span>
                </button>
              </>
            ) : !loading ? (
              <Link href="/login" onClick={() => handleNavClick("/login")} className={rowClass}>
                <NavRow icon={LogIn} title="Log in" description="Access your reports & profile" />
              </Link>
            ) : (
              <div className="flex min-h-[60px] w-full items-center gap-3.5 rounded-2xl border border-border/70 bg-card/40 px-4 py-3" aria-hidden="true">
                <span className="size-11 shrink-0 rounded-xl bg-secondary/70" />
                <span className="flex flex-1 flex-col gap-2">
                  <span className="h-3 w-24 rounded-full bg-secondary/70" />
                  <span className="h-2.5 w-32 rounded-full bg-secondary/50" />
                </span>
              </div>
            )}
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="mt-1 flex items-center justify-center gap-2 px-4 text-center text-xs text-muted-foreground"
          >
            <UserRound aria-hidden="true" size={14} />
            Research-informed, not a clinical diagnosis.
          </motion.p>
          </div>
        </motion.div>
      </div>
    </>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 text-sm text-muted-foreground">
        <nav aria-label="Site links" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link href="/ai" className="font-medium text-foreground underline-offset-4 hover:underline">
            TraitenceAI
          </Link>
          <Link href="/assessments" className="font-medium text-foreground underline-offset-4 hover:underline">
            Assessments
          </Link>
          <Link href="/articles" className="font-medium text-foreground underline-offset-4 hover:underline">
            Articles
          </Link>
          <Link href="/reviews" className="font-medium text-foreground underline-offset-4 hover:underline">
            Reviews
          </Link>
          <a
            href="https://creators.traitence.me"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Creators
          </a>
          <Link href="/tac" className="font-medium text-foreground underline-offset-4 hover:underline">
            Terms and Conditions
          </Link>
        </nav>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="max-w-md text-pretty leading-relaxed">
            Traitence assessments are research-informed tools for reflection and growth. They are not clinical diagnoses.
            If you are struggling, please reach out to a qualified professional. For more details, read our{" "}
            <Link href="/tac" className="font-medium text-foreground underline-offset-4 hover:underline">
              Terms and Conditions
            </Link>
            .
          </p>
          <p>© {new Date().getFullYear()} Traitence</p>
        </div>
      </div>
    </footer>
  )
}
