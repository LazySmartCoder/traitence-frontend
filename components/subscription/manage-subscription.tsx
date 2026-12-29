"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BadgeCheck, Check, CreditCard, Receipt, Sparkles } from "lucide-react"
import { useAuth } from "@/lib/auth"

const FREE_FEATURES = [
  "Take free assessments",
  "Basic result summary",
  "Save your profile and progress",
  "Access public resources",
]

const PLUS_FEATURES = [
  "All 50+ assessments and full reports",
  "TraitenceAI guidance on your results",
  "Question-by-question meaning",
  "Unlimited retakes and progress tracking",
  "Shareable results for resume or LinkedIn",
  "Cancel anytime",
]

const DUMMY_PURCHASES = [
  { id: "TR-1042", item: "Traitence Plus (Monthly)", date: "Apr 2, 2026", amount: "₹69", status: "Paid" },
  { id: "TR-1018", item: "Traitence Plus (Monthly)", date: "Mar 2, 2026", amount: "₹69", status: "Paid" },
  { id: "TR-0991", item: "Traitence Plus (Monthly)", date: "Feb 2, 2026", amount: "₹69", status: "Paid" },
]

export function ManageSubscription() {
  const { user } = useAuth()
  const [plan, setPlan] = useState<"free" | "plus">("free")
  const [message, setMessage] = useState("")

  useEffect(() => {
    setPlan(user?.subscribed ? "plus" : "free")
  }, [user?.subscribed])

  function switchToFree() {
    setPlan("free")
    setMessage("You're on the Free plan now. No payment was charged.")
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Manage subscription</h1>
        <p className="mt-2 text-sm text-muted-foreground">Review your purchases and choose the plan that fits you.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-card p-5 ring-1 ring-border/70">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CreditCard className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Current plan</p>
              <p className="text-lg font-semibold">{plan === "plus" ? "Traitence Plus" : "Free"}</p>
            </div>
          </div>
        </div>
        <div className="rounded-3xl bg-card p-5 ring-1 ring-border/70">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Receipt className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Purchases made</p>
              <p className="text-lg font-semibold">{DUMMY_PURCHASES.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-3xl bg-card p-5 ring-1 ring-border/70">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <BadgeCheck className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Account</p>
              <p className="truncate text-lg font-semibold">{user?.username ? `@${user.username}` : user?.name || "Signed in"}</p>
            </div>
          </div>
        </div>
      </div>

      {message && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">{message}</div>
      )}

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl bg-card p-6 ring-1 ring-border/70">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Free plan</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight">₹0</p>
              <p className="mt-1 text-sm text-muted-foreground">For getting started.</p>
            </div>
            {plan === "free" && (
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">Current</span>
            )}
          </div>
          <ul className="mt-6 flex flex-col gap-3">
            {FREE_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={switchToFree}
            disabled={plan === "free"}
            className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-border bg-background px-5 py-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-default disabled:opacity-60"
          >
            {plan === "free" ? "Current plan" : "Switch to Free"}
          </button>
          <p className="mt-3 text-xs text-muted-foreground">Switching to Free does not charge your payment method.</p>
        </div>

        <div className="rounded-3xl bg-foreground p-6 text-background ring-1 ring-foreground">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-background/70">
                <Sparkles className="size-4" aria-hidden="true" />
                Plus plan
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight">
                ₹69<span className="text-base font-normal text-background/60">/month</span>
              </p>
              <p className="mt-1 text-sm text-background/70">Full access to Traitence.</p>
            </div>
            {plan === "plus" && (
              <span className="rounded-full bg-background/15 px-3 py-1 text-xs font-medium text-background">Current</span>
            )}
          </div>
          <ul className="mt-6 flex flex-col gap-3">
            {PLUS_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-sm text-background/90">
                <Check className="mt-0.5 size-4 shrink-0 text-background" aria-hidden="true" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          {plan === "plus" ? (
            <div className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-background/15 px-5 py-3 text-sm font-medium text-background">
              Current plan
            </div>
          ) : (
            <Link
              href="/subscription"
              className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-background px-5 py-3 text-sm font-medium text-foreground transition-opacity hover:opacity-90"
            >
              Upgrade to Plus
            </Link>
          )}
          <p className="mt-3 text-xs text-background/60">Upgrading opens secure checkout. You can cancel anytime.</p>
        </div>
      </section>

      <section className="rounded-3xl bg-card p-6 ring-1 ring-border/70">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Purchase history</h2>
            <p className="mt-1 text-sm text-muted-foreground">Recent purchases on your account (sample data).</p>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
            {DUMMY_PURCHASES.length} purchases
          </span>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 text-muted-foreground">
                <th className="pb-3 pr-4 font-medium">Order</th>
                <th className="pb-3 pr-4 font-medium">Item</th>
                <th className="pb-3 pr-4 font-medium">Date</th>
                <th className="pb-3 pr-4 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {DUMMY_PURCHASES.map((purchase) => (
                <tr key={purchase.id} className="border-b border-border/50 last:border-0">
                  <td className="py-3 pr-4 font-medium">{purchase.id}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{purchase.item}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{purchase.date}</td>
                  <td className="py-3 pr-4">{purchase.amount}</td>
                  <td className="py-3">
                    <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                      {purchase.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
