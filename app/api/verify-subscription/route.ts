import { proxyPayment } from "../_payment-proxy"

export async function POST(request: Request) {
  return proxyPayment(request, "/api/verify-subscription/")
}
