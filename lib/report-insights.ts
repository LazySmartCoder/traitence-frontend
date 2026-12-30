export function needsDetailedInsights(insights: unknown): boolean {
  if (!Array.isArray(insights) || !insights.length) return true
  return insights.some((item: any) => {
    const text = String(item?.insight ?? "")
    const lower = text.toLowerCase()
    return (
      text.length < 140 ||
      lower.includes("suggests a preference in this") ||
      lower.includes("you selected") ||
      lower.includes("for this question:") ||
      lower.includes("that places your response")
    )
  })
}
