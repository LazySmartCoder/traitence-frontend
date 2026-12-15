"use client"

import { Loader2, Lock } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import { useAuth } from "@/lib/auth"

export function AiAccessGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const denied = !loading && (!user || !user.subscribed)

  useEffect(() => {
    if (!denied) return
    router.replace(user ? "/subscripton" : "/login")
  }, [denied, router, user])

  if (loading || denied) {
    return (
      <main className="flex h-dvh w-full flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        {denied ? (
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Lock className="size-5" aria-hidden="true" />
          </span>
        ) : (
          <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">
          {denied
            ? user
              ? "TraitenceAI needs an active Plus subscription. Opening plans..."
              : "Please log in to use TraitenceAI. Opening login..."
            : "Checking your access..."}
        </p>
      </main>
    )
  }

  return <>{children}</>
}
