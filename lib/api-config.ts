const local = "http://127.0.0.1:8000"
const env = (process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || "").trim().replace(/\/+$/, "")

export const API_BASE_URL = env || local
