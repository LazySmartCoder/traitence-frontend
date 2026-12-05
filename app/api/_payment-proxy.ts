import { NextResponse } from "next/server"
import { API_BASE_URL } from "@/lib/api-config"

export async function proxyPayment(request: Request, path: string) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ detail: "Invalid JSON body." }, { status: 400 })
  }

  try {
    const upstream = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    })

    const data = await upstream.json().catch(() => ({}))
    return NextResponse.json(data, { status: upstream.status })
  } catch {
    return NextResponse.json(
      { detail: "Could not reach the payment service." },
      { status: 502 },
    )
  }
}
