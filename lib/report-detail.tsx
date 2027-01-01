"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"

import { apiJson } from "./api-client"

export type ReportDetailState = {
  loading: boolean
  result: any | null
  error: string | null
  reload: () => void
}

const EMPTY_STATE: Omit<ReportDetailState, "reload"> = { loading: false, result: null, error: null }
const ReportDetailContext = createContext<ReportDetailState | null>(null)

function shapeReport(json: any) {
  const report = json?.report && typeof json.report === "object" ? json.report : {}
  const result = json?.result && typeof json.result === "object" ? json.result : {}
  const rawDimensions = Array.isArray(json?.dimensions) && json.dimensions.length
    ? json.dimensions
    : Array.isArray(report.dimensions)
      ? report.dimensions
      : []
  const dimensions = rawDimensions.map((dim: any) => ({
    key: dim?.key ?? dim?.label ?? "",
    label: dim?.label ?? dim?.key ?? "",
    score: Number(dim?.score ?? 0),
    band: dim?.band,
  }))
  const isIQ = String(json?.module_id ?? "").toUpperCase() === "IQ"

  return {
    slug: json?.slug,
    completedAt: json?.completed_at ? new Date(json.completed_at).getTime() : 0,
    overall: Number(json?.overall_score ?? 0),
    dimensions,
    reflections: [],
    moduleResult: result,
    ...(isIQ ? { iq: result } : {}),
    report,
    enhanced_insights: json?.enhanced_insights ?? report.enhanced_insights ?? {},
    ai_generated: Boolean(json?.ai_generated ?? report.ai_generated),
    free_preview: json?.free_preview ?? report.free_preview ?? null,
    response_quality: json?.response_quality ?? report.response_quality ?? null,
    reportId: json?.report_id ?? null,
    reportUid: json?.report_uid ?? null,
    recipientName: typeof json?.recipient_name === "string" ? json.recipient_name.trim() : "",
    scoreId: json?.score_id ?? null,
    purchased: Boolean(json?.purchased),
    unlocked: Boolean(json?.unlocked),
    reportStatus:
      typeof json?.report_status === "string"
        ? json.report_status
        : typeof report?.report_status === "string"
          ? report.report_status
          : "ready",
    questions: Array.isArray(json?.questions) ? json.questions : [],
    answers: json?.answers && typeof json.answers === "object" ? json.answers : {},
    question_insights: Array.isArray(json?.question_insights)
      ? json.question_insights
      : Array.isArray(report.question_insights)
        ? report.question_insights
        : [],
    archetype: json?.archetype ?? report.archetype ?? null,
    historical_figure: json?.historical_figure ?? report.historical_figure ?? null,
    next_assessment: json?.next_assessment ?? report.next_assessment ?? null,
  }
}

function detailPath(ref: string | number) {
  const value = String(ref)
  return /^\d+$/.test(value)
    ? `/assessments/reports/id/${value}/`
    : `/assessments/reports/uid/${encodeURIComponent(value)}/`
}

export function useReportDetailFetch(ref?: string | number | null): ReportDetailState {
  const [state, setState] = useState<Omit<ReportDetailState, "reload">>(ref ? { ...EMPTY_STATE, loading: true } : EMPTY_STATE)
  const [tick, setTick] = useState(0)
  const reload = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    if (!ref) {
      setState(EMPTY_STATE)
      return
    }
    let active = true
    setState((prev) => (prev.result ? { ...prev, loading: false } : { ...EMPTY_STATE, loading: true }))
    apiJson<any>(detailPath(ref))
      .then((json) => {
        if (active) setState({ loading: false, result: shapeReport(json), error: null })
      })
      .catch((err: any) => {
        if (active) {
          setState((prev) =>
            prev.result
              ? { ...prev, loading: false }
              : { loading: false, result: null, error: err?.message || "This report could not be loaded." }
          )
        }
      })
    return () => {
      active = false
    }
  }, [ref, tick])

  return { ...state, reload }
}

export function ReportDetailProvider({ reportRef, children }: { reportRef?: string | number | null; children: ReactNode }) {
  const state = useReportDetailFetch(reportRef)
  return <ReportDetailContext.Provider value={state}>{children}</ReportDetailContext.Provider>
}

export function useReportDetail() {
  return useContext(ReportDetailContext)
}
