const local = "https://traitence-backend.vercel.app/"

// Single root variable for the backend endpoint. Change this env var only.
const env = (process.env.NEXT_PUBLIC_BACKEND_URL || "").trim().replace(/\/+$/, "")

export const BACKEND_URL = (env || local).replace(/\/+$/, "")
export const API_BASE_URL = BACKEND_URL
