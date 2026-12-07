const FALLBACK_API_BASE_URL = "https://traitence-backend.vercel.app"

const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim()

export const API_BASE_URL = (configured || FALLBACK_API_BASE_URL).replace(/\/+$/, "")
