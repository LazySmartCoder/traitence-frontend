// const local = "http://127.0.0.1:8000"
const local = "https://traitence-backend.vercel.app/"
const env = (process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || "").trim().replace(/\/+$/, "")
const isLocalHost =
  typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")

export const API_BASE_URL =
  process.env.NODE_ENV === "development" || isLocalHost ? local : (env || local)
