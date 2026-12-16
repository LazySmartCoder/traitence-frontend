"use client"

import { useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import { useAuth } from "@/lib/auth"

export function AiAccessGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const denied = !loading && (!user || !user.subscribed)

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.replace("/login?next=/ai")
      return
    }
    if (!user.subscribed) {
      router.replace("/subscripton")
    }
  }, [loading, router, user])

  if (loading || denied) return null

  return <>{children}</>
}
