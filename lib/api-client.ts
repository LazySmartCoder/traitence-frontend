export async function apiFetch(path: string, init: RequestInit = {}) {
  const withSlash = path.startsWith("/") ? path : `/${path}`
  const [pathname, query] = withSlash.split("?")
  const normalized = `${pathname.replace(/\/+$/, "")}/${query ? `?${query}` : ""}`
  const headers = new Headers(init.headers)
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  headers.set("x-backend-path", normalized)
  return fetch(`/api/backend${normalized}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  })
}

export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(path, init)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const detail = (data as { detail?: string })?.detail
    throw new Error(typeof detail === "string" ? detail : `Request failed (${res.status})`)
  }
  return data as T
}
