"use client"

import { useEffect } from "react"

function isEditableTarget(target: EventTarget | null): boolean {
  const el =
    target instanceof HTMLElement
      ? target
      : target instanceof Node
        ? target.parentElement
        : null
  if (!el) return false
  const tag = el.tagName
  return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable
}

export function ContentProtection() {
  useEffect(() => {
    const onContextMenu = (event: MouseEvent) => {
      if (isEditableTarget(event.target)) return
      event.preventDefault()
    }

    const onCopyOrCut = (event: ClipboardEvent) => {
      if (event.type === "cut" && isEditableTarget(event.target)) return
      event.preventDefault()
    }

    const onSelectStart = (event: Event) => {
      if (isEditableTarget(event.target)) return
      event.preventDefault()
    }

    const onDragStart = (event: DragEvent) => {
      event.preventDefault()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key
      const lower = key.toLowerCase()
      const mod = event.ctrlKey || event.metaKey

      if (key === "PrintScreen" || event.code === "PrintScreen") {
        event.preventDefault()
        return
      }

      if (mod && lower === "p") {
        event.preventDefault()
        return
      }

      if (
        key === "F12" ||
        (mod && (lower === "s" || lower === "u")) ||
        (mod && event.shiftKey && (lower === "i" || lower === "j" || lower === "c")) ||
        (event.metaKey && event.altKey && (lower === "i" || lower === "j" || lower === "c" || lower === "u"))
      ) {
        event.preventDefault()
        return
      }

      if (mod && (lower === "c" || lower === "x" || lower === "a") && !isEditableTarget(event.target)) {
        event.preventDefault()
      }
    }

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "PrintScreen" || event.code === "PrintScreen") {
        event.preventDefault()
      }
    }

    document.addEventListener("contextmenu", onContextMenu, true)
    document.addEventListener("copy", onCopyOrCut, true)
    document.addEventListener("cut", onCopyOrCut, true)
    document.addEventListener("selectstart", onSelectStart, true)
    document.addEventListener("dragstart", onDragStart, true)
    window.addEventListener("keydown", onKeyDown, true)
    window.addEventListener("keyup", onKeyUp, true)

    return () => {
      document.removeEventListener("contextmenu", onContextMenu, true)
      document.removeEventListener("copy", onCopyOrCut, true)
      document.removeEventListener("cut", onCopyOrCut, true)
      document.removeEventListener("selectstart", onSelectStart, true)
      document.removeEventListener("dragstart", onDragStart, true)
      window.removeEventListener("keydown", onKeyDown, true)
      window.removeEventListener("keyup", onKeyUp, true)
    }
  }, [])

  return null
}
