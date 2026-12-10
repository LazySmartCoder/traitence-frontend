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

export async function proxyRequest(request: Request, path: string) {
  const method = request.method.toUpperCase()
  const body = method === "GET" || method === "HEAD" ? undefined : await request.text()

  try {
    const upstream = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: upstreamHeaders(request),
      body,
      cache: "no-store",
      redirect: "manual",
    })

    const data = await upstream.text()
    const response = new NextResponse(data, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") || "application/json",
      },
    })
    relayCookies(upstream, response)
    return response
  } catch {
    return NextResponse.json({ detail: "Could not reach the server." }, { status: 502 })
  }
}

export async function proxyPayment(request: Request, path: string) {
  return proxyRequest(request, path)
}
