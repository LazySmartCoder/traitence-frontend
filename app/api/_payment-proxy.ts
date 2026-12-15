import { NextResponse } from "next/server"
import { API_BASE_URL } from "@/lib/api-config"

function upstreamHeaders(request: Request) {
  const headers: Record<string, string> = {}
  const contentType = request.headers.get("content-type")
  const cookie = request.headers.get("cookie")
  const authorization = request.headers.get("authorization")
  const accept = request.headers.get("accept")
  if (contentType) headers["content-type"] = contentType
  if (cookie) headers["cookie"] = cookie
  if (authorization) headers["authorization"] = authorization
  if (accept) headers["accept"] = accept
  return headers
}

function relayCookies(upstream: Response, response: NextResponse) {
  const getSetCookie = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie
  const cookies = typeof getSetCookie === "function" ? getSetCookie.call(upstream.headers) : []
  for (const cookie of cookies) response.headers.append("set-cookie", cookie)
}

export async function proxyRequest(request: Request, path: string, timeoutMs = 300_000) {
  const method = request.method.toUpperCase()
  const body = method === "GET" || method === "HEAD" ? undefined : await request.text()

  try {
    const upstream = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: upstreamHeaders(request),
      body,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
    })

    const contentType = upstream.headers.get("content-type") || "application/json"
    const isStream = contentType.includes("application/x-ndjson") || contentType.includes("text/event-stream")

    if (isStream && upstream.body) {
      const response = new NextResponse(upstream.body, {
        status: upstream.status,
        headers: {
          "content-type": contentType,
          "cache-control": "no-cache, no-transform",
          "x-accel-buffering": "no",
        },
      })
      relayCookies(upstream, response)
      return response
    }

    const data = await upstream.text()
    const response = new NextResponse(data, {
      status: upstream.status,
      headers: {
        "content-type": contentType,
      },
    })
    relayCookies(upstream, response)
    return response
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")
    return NextResponse.json(
      { detail: timedOut ? "The assessment server took too long to respond." : "Could not reach the server." },
      { status: timedOut ? 504 : 502 },
    )
  }
}

export async function proxyPayment(request: Request, path: string) {
  return proxyRequest(request, path)
}
