import { API_BASE_URL } from "@/lib/api-config"
import { apiFetch } from "@/lib/api-client"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { clearProgress } from "@/lib/store"

function targetsFor(slug: string) {
  const code = moduleCodeForSlug(slug)
  const isIQ = slug === "logical-reasoning" || slug === "intelligence-cognitive" || code === "IQ"
  if (isIQ) {
    return {
      variantKey: `traitence:iq-variant:${slug}`,
      variantUrl: "/assessments/IQ/variant/",
      fallbackUrl: `${API_BASE_URL}/api/IQ`,
    }
  }
  if (code) {
    return {
      variantKey: `traitence:bank-variant:${code}`,
      variantUrl: `/assessments/${code}/variant/`,
      fallbackUrl: `${API_BASE_URL}/api/${code}`,
    }
  }
  return null
}

export async function prepareAssessmentQuestions(slug: string): Promise<void> {
  const targets = targetsFor(slug)
  if (!targets || typeof window === "undefined") return

  try {
    const res = await apiFetch(targets.variantUrl)
    const json = await res.json().catch(() => null)
    if (res.ok && json && Array.isArray(json.questions) && json.questions.length > 0) {
      try {
        window.localStorage.setItem(targets.variantKey, JSON.stringify(json))
      } catch {}
      return
    }
  } catch {}

  const fallbackRes = await fetch(targets.fallbackUrl, { cache: "no-store" })
  const fallbackJson = await fallbackRes.json().catch(() => null)
  if (!fallbackRes.ok || !fallbackJson || !Array.isArray(fallbackJson.questions) || !fallbackJson.questions.length) {
    throw new Error("Could not load assessment questions.")
  }
  try {
    window.localStorage.setItem(targets.variantKey, JSON.stringify(fallbackJson))
  } catch {}
}

export function clearAssessmentProgress(slug: string): void {
  clearProgress(slug)
  try {
    const code = moduleCodeForSlug(slug)
    window.localStorage.removeItem(`traitence:iq-bank:${slug}`)
    window.localStorage.removeItem(`traitence:iq-times:${slug}`)
    if (code) {
      window.localStorage.removeItem(`traitence:bank:${code}`)
      window.localStorage.removeItem(`traitence:bank-time:${code}`)
    }
  } catch {}
}
