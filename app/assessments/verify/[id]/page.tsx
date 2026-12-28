import type { Metadata } from "next"

import { SiteFooter, SiteHeader } from "@/components/site-header"
import { API_BASE_URL } from "@/lib/api-config"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Assessment verification — Traitence",
  robots: { index: false, follow: false },
}

async function checkCredential(id: string): Promise<boolean> {
  if (!id) return false
  try {
    const res = await fetch(`${API_BASE_URL}/api/certificates/verify/${encodeURIComponent(id)}/`, {
      cache: "no-store",
    })
    if (!res.ok) return false
    const data = (await res.json()) as { valid?: boolean }
    return data?.valid === true
  } catch {
    return false
  }
}

export default async function AssessmentVerifyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params
  const id = decodeURIComponent(rawId || "").trim()
  const verified = await checkCredential(id)

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main
        className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-12 md:py-16"
        style={{
          backgroundColor: verified ? "#F5F8F3" : "#FAF6F4",
          backgroundImage: verified
            ? "radial-gradient(58% 46% at 50% 32%, rgba(188, 232, 163, 0.34), transparent 72%), radial-gradient(40% 35% at 50% 92%, rgba(36, 75, 55, 0.06), transparent 70%)"
            : "radial-gradient(58% 46% at 50% 32%, rgba(226, 128, 108, 0.16), transparent 72%), radial-gradient(40% 35% at 50% 92%, rgba(140, 38, 26, 0.05), transparent 70%)",
        }}
      >
      <section
        aria-live="polite"
        className={`relative w-full max-w-[450px] overflow-hidden rounded-[32px] border bg-white text-center shadow-[0_28px_80px_-28px_rgba(22,36,28,0.22),0_4px_18px_-8px_rgba(22,36,28,0.08)] ${
          verified ? "border-[#244B37]/14" : "border-[#B42318]/15"
        }`}
      >
        <div
          aria-hidden="true"
          className="h-1.5 w-full"
          style={{
            background: verified
              ? "linear-gradient(90deg, #183325 0%, #28523c 50%, #183325 100%)"
              : "linear-gradient(90deg, #8E1F14 0%, #C43B2B 50%, #8E1F14 100%)",
          }}
        />

        <div className="flex flex-col items-center px-8 pt-10 pb-9 sm:px-11">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/certificate/logo-mark.png" alt="Traitence logo" className="h-6 w-auto" />
            <span className="text-[19px] font-bold leading-none tracking-tight text-[#19452D]">traitence</span>
          </div>

          <div className="mt-9 mb-7">
            <svg viewBox="0 0 148 148" className="size-36" role="img" aria-label={verified ? "Verified seal" : "Not verified symbol"}>
              <defs>
                <linearGradient id="verify-medallion" x1="0" y1="0" x2="1" y2="1">
                  {verified ? (
                    <>
                      <stop offset="0%" stopColor="#2F5D45" />
                      <stop offset="100%" stopColor="#173223" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#C94232" />
                      <stop offset="100%" stopColor="#8C1D12" />
                    </>
                  )}
                </linearGradient>
              </defs>
              <circle
                cx="74"
                cy="74"
                r="70"
                fill="none"
                stroke={verified ? "#28523c" : "#B42318"}
                strokeOpacity="0.3"
                strokeWidth="1.8"
                strokeDasharray="1 5.4"
                strokeLinecap="round"
              />
              <circle
                cx="74"
                cy="74"
                r="59"
                fill={verified ? "#EDF5E7" : "#FCEBE7"}
              />
              <circle cx="74" cy="74" r="47" fill="url(#verify-medallion)" />
              <circle
                cx="74"
                cy="74"
                r="42"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.22"
                strokeWidth="1"
              />
              {verified ? (
                <path
                  d="M53 75.5 67.5 90 96 59.5"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <path
                  d="M58 58l32 32M90 58L58 90"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </div>

          <p
            className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${
              verified ? "text-[#28523c]" : "text-[#A82A1D]"
            }`}
          >
            {verified ? "Authentic assessment" : "Verification failed"}
          </p>
          <h1
            className={`mt-2.5 font-semibold tracking-[-0.035em] text-[#16241C] ${
              verified ? "text-[46px] leading-[1.08]" : "text-[40px] leading-[1.12]"
            }`}
          >
            {verified ? "Verified" : "Not verified"}
          </h1>
          <p className="mt-4 max-w-[310px] text-[15px] leading-relaxed text-[#5B6C62]">
            {verified
              ? "This assessment is genuine and verified in the official Traitence registry."
              : "We couldn’t find this ID in the Traitence registry. This assessment could not be verified."}
          </p>

          <div className="mt-9 flex w-full flex-col items-center gap-2.5 border-t border-[#244B37]/10 pt-6">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7A8A80]">Assessment ID</span>
            <span
              className={`max-w-full rounded-full px-4 py-1.5 font-mono text-[13px] font-medium break-all ${
                verified ? "bg-[#F1F6EE] text-[#244B37]" : "bg-[#FBF0EE] text-[#9C2418]"
              }`}
            >
              {id || "—"}
            </span>
          </div>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  )
}
