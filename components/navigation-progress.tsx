"use client"

import { useEffect, useRef, useState } from "react"

const TICK_MS = 180
const COMPLETE_MS = 200
const MAX_WAIT_MS = 10000

export function NavigationProgress() {
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)
  const activeRef = useRef(false)
  const progressRef = useRef(0)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const doneRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const maxRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const clearTimers = () => {
      if (tickRef.current !== null) clearInterval(tickRef.current)
      if (doneRef.current !== null) clearTimeout(doneRef.current)
      if (maxRef.current !== null) clearTimeout(maxRef.current)
      tickRef.current = null
      doneRef.current = null
      maxRef.current = null
    }

    const finish = () => {
      if (!activeRef.current) return
      clearTimers()
      progressRef.current = 100
      setProgress(100)
      doneRef.current = setTimeout(() => {
        activeRef.current = false
        setVisible(false)
        setProgress(0)
        doneRef.current = null
      }, COMPLETE_MS)
    }

    const start = () => {
      clearTimers()
      activeRef.current = true
      progressRef.current = 12
      setProgress(12)
      setVisible(true)
      tickRef.current = setInterval(() => {
        progressRef.current = Math.min(90, progressRef.current + (90 - progressRef.current) * 0.28)
        setProgress(progressRef.current)
      }, TICK_MS)
      maxRef.current = setTimeout(finish, MAX_WAIT_MS)
    }

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target
      if (!(target instanceof Element)) return
      const link = target.closest("a[href]")
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download")) return
      if (link.target && link.target !== "_self") return
      let url: URL
      try {
        url = new URL(link.href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      start()
    }

    const onPopState = () => start()

    const originalPushState = window.history.pushState
    const originalReplaceState = window.history.replaceState
    const wrap = (original: typeof originalPushState): typeof originalPushState =>
      function (this: History, ...args) {
        const result = original.apply(this, args)
        if (activeRef.current) window.setTimeout(finish, 0)
        return result
      }
    window.history.pushState = wrap(originalPushState)
    window.history.replaceState = wrap(originalReplaceState)

    document.addEventListener("click", onClick, true)
    window.addEventListener("popstate", onPopState)

    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("popstate", onPopState)
      window.history.pushState = originalPushState
      window.history.replaceState = originalReplaceState
      clearTimers()
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[120] h-[3px] transition-opacity duration-200 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <div
        className="h-full origin-left bg-primary shadow-[0_0_12px_rgba(36,75,55,0.55)] transition-transform duration-200 ease-out"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  )
}
