"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { apiFetch } from "./api-client"
import { clearEmail, clearSession, saveEmail } from "./store"

export type CompletedArchetype = {
  id?: string | null
  name?: string | null
  tagline?: string | null
  theme?: string | null
  image_url?: string | null
}

export type CompletedReport = {
  module_id: string
  module_name: string
  overall_score: number | null
  completed_at: string | null
  report_id: number
  report_uid?: string | null
  purchased?: boolean
  top_dimension: string | null
  short_description?: string | null
  archetype?: CompletedArchetype | null
}

export type AuthUser = {
  username: string | null
  name: string
  email: string
  mobile: string
  avatar: string
  subscribed: boolean
  show_public_details: boolean
  show_public_reports: boolean
  completed: CompletedReport[]
}

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  refresh: () => Promise<AuthUser | null>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const mounted = useRef(true)

  const refresh = useCallback(async () => {
    try {
      const res = await apiFetch("/auth/me/")
      if (res.status === 401 || !res.ok) {
        if (mounted.current) setUser(null)
        return null
      }
      const data = (await res.json().catch(() => null)) as AuthUser | null
      const next = data && typeof data.email === "string" ? data : null
      if (next) saveEmail(next.email)
      if (mounted.current) setUser(next)
      return next
    } catch {
      if (mounted.current) setUser(null)
      return null
    } finally {
      if (mounted.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    mounted.current = true
    clearSession()
    void refresh()
    return () => {
      mounted.current = false
    }
  }, [refresh])

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout/", { method: "POST" })
    } catch {
    }
    clearSession()
    clearEmail()
    if (mounted.current) setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, refresh, logout }), [user, loading, refresh, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}
