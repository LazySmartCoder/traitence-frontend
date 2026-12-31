"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BadgeCheck, Check, CreditCard, Receipt, Sparkles } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { apiJson } from "@/lib/api-client"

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

const CANCEL_REASONS = [
  "Too expensive for me",
  "I didn't use it enough",
  "I'm missing a feature I need",
  "I had technical issues",
  "I found an alternative",
  "Other",
]

type TxnHistory = {
  id: number
  txn_type: "report" | "subscription" | string
  status: "created" | "paid" | "failed" | string
  amount_paise: number
  amount: number
  currency: string
  email: string
  module_id: string
  report_id: number | null
  report_uid: string
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_subscription_id: string
  created_at: string | null
  paid_at: string | null
}

function formatDate(value: string | null) {
  if (!value) return "-"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "-"
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

function formatAmount(amountPaise: number, currency: string) {
  const amount = amountPaise / 100
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: currency || "INR", maximumFractionDigits: 2 }).format(amount)
  } catch {
    return `${currency || "INR"} ${amount.toFixed(2)}`
  }
}

function txnLabel(txn: TxnHistory) {
  if (txn.txn_type === "subscription") return "Traitence Plus (Subscription)"
  if (txn.txn_type === "report") return txn.module_id ? `Report (${txn.module_id})` : "Report"
  return txn.txn_type || "Transaction"
}

function statusLabel(status: string) {
  if (status === "paid") return "Paid"
  if (status === "created") return "Created"
  if (status === "failed") return "Failed"
  return status || "-"
}

export function ManageSubscription() {
  const { user, refresh } = useAuth()
  const [plan, setPlan] = useState<"free" | "plus">("free")
  const [message, setMessage] = useState("")
  const [transactions, setTransactions] = useState<TxnHistory[]>([])
  const [loadingTxns, setLoadingTxns] = useState(true)
  const [txnError, setTxnError] = useState("")
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState("")
  const [cancelReasonOther, setCancelReasonOther] = useState("")
  const [cancelStep, setCancelStep] = useState<"reason" | "confirm">("reason")
  const [cancelError, setCancelError] = useState("")
  const [canceling, setCanceling] = useState(false)

  useEffect(() => {
    setPlan(user?.subscribed ? "plus" : "free")
  }, [user?.subscribed])

  useEffect(() => {
    let mounted = true
    setLoadingTxns(true)
    setTxnError("")
    apiJson<{ transactions: TxnHistory[] }>("/transactions/")
      .then((data) => {
        if (!mounted) return
        setTransactions(Array.isArray(data.transactions) ? data.transactions : [])
      })
      .catch((err) => {
        if (!mounted) return
        setTransactions([])
        setTxnError(err instanceof Error ? err.message : "Could not load transactions.")
      })
      .finally(() => {
        if (mounted) setLoadingTxns(false)
      })
    return () => {
      mounted = false
    }
  }, [user?.email])

  function openCancelModal() {
    setCancelReason("")
    setCancelReasonOther("")
    setCancelError("")
    setCancelStep("reason")
    setShowCancelModal(true)
  }

  function closeCancelModal() {
    if (canceling) return
    setShowCancelModal(false)
    setCancelError("")
    setCancelStep("reason")
  }

  function selectedReasonText() {
    if (cancelReason === "Other") return cancelReasonOther.trim() ? `Other: ${cancelReasonOther.trim()}` : "Other"
    return cancelReason.trim()
  }

  function continueToConfirm() {
    if (!cancelReason) {
      setCancelError("Please select a reason before continuing.")
      return
    }
    if (cancelReason === "Other" && !cancelReasonOther.trim()) {
      setCancelError("Please tell us a bit more.")
      return
    }
    setCancelError("")
    setCancelStep("confirm")
  }

  async function confirmSwitchToFree() {
    setCanceling(true)
    setCancelError("")
    try {
      await apiJson<{ success: boolean }>("/cancel-subscription/", {
        method: "POST",
        body: JSON.stringify({ reason: selectedReasonText(), confirm: true }),
      })
      setPlan("free")
      setMessage("You're on the Free plan now. Your subscription was cancelled and you won't be charged again.")
      setShowCancelModal(false)
      setCancelStep("reason")
      setCancelReason("")
      setCancelReasonOther("")
      await refresh()
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : "Could not switch to the Free plan.")
    } finally {
      setCanceling(false)
    }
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
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Transactions</p>
              <p className="text-lg font-semibold">{loadingTxns ? "—" : transactions.length}</p>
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
            onClick={openCancelModal}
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

      {showCancelModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-card p-6 shadow-xl ring-1 ring-border/70">
            {cancelStep === "reason" ? (
              <>
                <h2 className="text-xl font-semibold tracking-tight">Switch to Free?</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  We&apos;re sorry to see you go. Before you switch, could you tell us why you want to leave? Your feedback helps us improve.
                </p>
                <p className="mt-5 text-sm font-medium">Reason for leaving</p>
                <div className="mt-3 flex flex-col gap-2">
                  {CANCEL_REASONS.map((option) => (
                    <label key={option} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/70 px-4 py-3 text-sm hover:bg-muted/40">
                      <input
                        type="radio"
                        name="cancel-reason"
                        value={option}
                        checked={cancelReason === option}
                        onChange={() => { setCancelReason(option); setCancelError("") }}
                        className="size-4 accent-foreground"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
                {cancelReason === "Other" && (
                  <textarea
                    value={cancelReasonOther}
                    onChange={(e) => setCancelReasonOther(e.target.value)}
                    rows={3}
                    maxLength={1000}
                    placeholder="Please tell us a bit more…"
                    className="mt-3 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                )}
                {cancelError && <p className="mt-3 text-sm text-destructive">{cancelError}</p>}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button type="button" onClick={closeCancelModal} className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted">
                    Keep Plus
                  </button>
                  <button type="button" onClick={continueToConfirm} className="inline-flex items-center justify-center rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:opacity-90">
                    Continue
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold tracking-tight">Confirm downgrade</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Just to be sure — switching to Free will cancel your Traitence Plus subscription now and you won&apos;t be charged again. You can always upgrade later.
                </p>
                <div className="mt-4 rounded-2xl bg-muted/50 px-4 py-3 text-sm">
                  <p className="font-medium text-foreground">Your reason</p>
                  <p className="mt-1 text-muted-foreground">{selectedReasonText()}</p>
                </div>
                {cancelError && <p className="mt-3 text-sm text-destructive">{cancelError}</p>}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button type="button" onClick={() => { setCancelStep("reason"); setCancelError("") }} disabled={canceling} className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-60">
                    Go back
                  </button>
                  <button type="button" onClick={confirmSwitchToFree} disabled={canceling} className="inline-flex items-center justify-center rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:opacity-90 disabled:opacity-60">
                    {canceling ? "Switching…" : "Yes, switch to Free"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <section className="rounded-3xl bg-card p-6 ring-1 ring-border/70">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Transaction history</h2>
            <p className="mt-1 text-sm text-muted-foreground">Transactions from your account.</p>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
            {loadingTxns ? "…" : `${transactions.length} total`}
          </span>
        </div>
        {txnError && (
          <div className="mt-4 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{txnError}</div>
        )}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 text-muted-foreground">
                <th className="pb-3 pr-4 font-medium">Date</th>
                <th className="pb-3 pr-4 font-medium">Item</th>
                <th className="pb-3 pr-4 font-medium">Amount</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 pr-4 font-medium">Payment ID</th>
                <th className="pb-3 font-medium">Order/Sub ID</th>
              </tr>
            </thead>
            <tbody>
              {loadingTxns ? (
                <tr>
                  <td className="py-6 text-muted-foreground" colSpan={6}>Loading transactions…</td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td className="py-6 text-muted-foreground" colSpan={6}>No transactions yet.</td>
                </tr>
              ) : (
                transactions.map((txn) => {
                  const ref = txn.razorpay_subscription_id || txn.razorpay_order_id || "-"
                  const isPaid = txn.status === "paid"
                  const isFailed = txn.status === "failed"
                  return (
                    <tr key={txn.id} className="border-b border-border/50 last:border-0">
                      <td className="py-3 pr-4 text-muted-foreground">{formatDate(txn.paid_at || txn.created_at)}</td>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{txnLabel(txn)}</div>
                        <div className="text-xs text-muted-foreground">{txn.txn_type}</div>
                      </td>
                      <td className="py-3 pr-4">{formatAmount(txn.amount_paise, txn.currency)}</td>
                      <td className="py-3 pr-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${isPaid ? "bg-primary/10 text-primary" : isFailed ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground"}`}>
                          {statusLabel(txn.status)}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">{txn.razorpay_payment_id || "-"}</td>
                      <td className="py-3 font-mono text-xs text-muted-foreground">{ref}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
