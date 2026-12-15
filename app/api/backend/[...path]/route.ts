import { proxyRequest } from "../../_payment-proxy"

const PREFIX = "/api/backend"

async function handler(request: Request) {
  const url = new URL(request.url)
  const requested = request.headers.get("x-backend-path")
  const path = requested || (url.pathname.startsWith(PREFIX) ? url.pathname.slice(PREFIX.length) : url.pathname)
  const target = `/api${path.startsWith("/") ? path : `/${path}`}`
  return proxyRequest(request, target, 300_000)
}

export const GET = handler
export const POST = handler
export const PUT = handler
export const PATCH = handler
export const DELETE = handler
export const HEAD = handler
export const OPTIONS = handler

export const dynamic = "force-dynamic"

export const runtime = "nodejs"
export const maxDuration = 300
