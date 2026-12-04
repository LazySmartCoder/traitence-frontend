import { NextResponse } from "next/server"

const API_BASE = (
  process.env.BACKEND_API_URL ?? "https://traitence-backend-mwh61t1xt.vercel.app"
).replace(/\/+$/, "")

export async function proxyPayment(request: Request, path: string) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ detail: "Invalid JSON body." }, { status: 400 })
  }

  try {
    const upstream = await fetch(`${API_BASE}${path}`, {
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
