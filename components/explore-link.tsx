"use client"

import { useLenis } from "lenis/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, type MouseEvent, type ReactNode } from "react"

export const EXPLORE_SECTION_ID = "explore"

export function ExploreLink({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname()
  const lenis = useLenis()

  function scrollToSection() {
    const el = document.getElementById(EXPLORE_SECTION_ID)
    if (!el) return
    if (lenis) {
      lenis.scrollTo(el, { offset: -80, duration: 1.2 })
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  useEffect(() => {
    if (pathname !== "/") return
    if (window.location.hash !== `#${EXPLORE_SECTION_ID}`) return
    const timeout = window.setTimeout(scrollToSection, 80)
    return () => window.clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, lenis])

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (pathname !== "/") return
    event.preventDefault()
    scrollToSection()
    window.history.replaceState(null, "", `#${EXPLORE_SECTION_ID}`)
  }

  return (
    <Link href={`/#${EXPLORE_SECTION_ID}`} onClick={handleClick} className={className}>
      {children}
    </Link>
  )
}
