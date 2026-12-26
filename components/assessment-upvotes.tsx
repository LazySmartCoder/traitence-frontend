"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/api-client"

let pending: Promise<Record<string, number>> | null = null

export function loadUpvotes(): Promise<Record<string, number>> {
  if (!pending) {
    pending = apiFetch("/assessments/upvotes/")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => (json?.upvotes && typeof json.upvotes === "object" ? json.upvotes : {}))
      .catch(() => ({}))
  }
  return pending
}

export function UpvoteCount({ code }: { code?: string }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!code) return
    let active = true
    loadUpvotes().then((map) => {
      if (active) setCount(Number(map[code]) || 0)
    })
    return () => {
      active = false
    }
  }, [code])
  return <>{count}</>
}
