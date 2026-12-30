export const AI_COMMAND_PARAM = "ask"

export function aiCommandHref(command: string): string {
  return `/ai?${AI_COMMAND_PARAM}=${encodeURIComponent(command)}`
}

export function readAiCommand(): string | null {
  if (typeof window === "undefined") return null
  const value = new URLSearchParams(window.location.search).get(AI_COMMAND_PARAM)
  return value?.trim() ? value.trim() : null
}

export function clearAiCommand(): void {
  if (typeof window === "undefined") return
  const url = new URL(window.location.href)
  url.searchParams.delete(AI_COMMAND_PARAM)
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`)
}
