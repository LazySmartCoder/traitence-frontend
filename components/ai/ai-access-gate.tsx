"use client"

import { useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import { useAuth } from "@/lib/auth"

export function AiAccessGate({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (user && !user.subscribed) {
      router.replace("/subscription")
    }
  }, [loading, router, user])

  if (loading || !user) return <>{fallback}</>
  if (!user.subscribed) return null

  return <>{children}</>
}
