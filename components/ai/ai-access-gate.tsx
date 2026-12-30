"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { useAuth } from "@/lib/auth"
import { readAiCommand } from "@/lib/ai-command"

export function AiAccessGate({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [commandChecked, setCommandChecked] = useState(false)
  const [allowCommand, setAllowCommand] = useState(false)

  useEffect(() => {
    setAllowCommand(Boolean(readAiCommand()))
    setCommandChecked(true)
  }, [])

  useEffect(() => {
    if (loading || !commandChecked) return
    if (user && !user.subscribed && !allowCommand) {
      router.replace("/subscription")
    }
  }, [allowCommand, commandChecked, loading, router, user])

  if (loading || !user) return <>{fallback}</>
  if (!user.subscribed && !allowCommand) return commandChecked ? null : <>{fallback}</>

  return <>{children}</>
}
