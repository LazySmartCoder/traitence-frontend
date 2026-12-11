"use client"

import { useEffect, useState } from "react"
import { AnimatePresence } from "motion/react"
import { AiSplash } from "./ai-splash"
import { AiChat } from "./ai-chat"

export function AiExperience() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 5000)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence mode="wait">
      {ready ? <AiChat key="chat" /> : <AiSplash key="splash" />}
    </AnimatePresence>
  )
}
