"use client"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import Image from "next/image"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  ArrowUp,
  Briefcase,
  Crown,
  Fingerprint,
  HeartHandshake,
  Menu as MenuIcon,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from "lucide-react"
import { clearAiCommand, readAiCommand } from "@/lib/ai-command"
import { apiFetch, apiJson } from "@/lib/api-client"
import { cn } from "@/lib/utils"

type Role = "user" | "assistant"

type Message = {
  id: string
  role: Role
  content: string
}

type Session = {
  id: string
  title: string
  messages: Message[]
}

type StreamEvent = {
  type: "chunk" | "done" | "error"
  content?: string
  detail?: string
  user_message?: Message
  assistant_message?: Message
  session?: { id: string; title: string }
}

const SUGGESTIONS = [
  { icon: Fingerprint, label: "Explain my personality type" },
  { icon: HeartHandshake, label: "Based on my relationship score, should I date someone right now?" },
  { icon: Briefcase, label: "Which career path suits me best based on my scores and assessment answers?" },
  { icon: Crown, label: "How can I improve to become a better leader?" },
]

const LOADING_WORDS = [
  "Thinking",
  "Mulling",
  "Searching",
  "Analysing",
  "Finding",
  "Reasoning",
  "Reflecting",
  "Reviewing",
  "Connecting",
  "Composing",
]

export function AiChat() {
  const reduce = useReducedMotion() ?? false
  const [sessions, setSessions] = useState<Session[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const [streamingId, setStreamingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const autoSentRef = useRef(false)

  const active = sessions.find((session) => session.id === activeId)
  const messages = active?.messages ?? []

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await apiJson<{ sessions: Session[] }>("/chat/sessions/")
        if (cancelled) return
        const list = Array.isArray(data.sessions) ? data.sessions : []
        setSessions(list)
        setActiveId((current) => current ?? list[0]?.id ?? null)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load your chats.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (loading || autoSentRef.current) return
    const command = readAiCommand()
    if (!command) return
    autoSentRef.current = true
    clearAiCommand()
    void send(command, { newChat: true })
  }, [loading])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: typing || reduce ? "auto" : "smooth" })
  }, [messages, typing, reduce])

  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = "auto"
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`
  }, [input])

  function focusComposer() {
    requestAnimationFrame(() => textareaRef.current?.focus())
  }

  function newChat() {
    setActiveId(null)
    setInput("")
    setTyping(false)
    setError(null)
    setSidebarOpen(false)
    focusComposer()
  }

  function selectSession(id: string) {
    setActiveId(id)
    setInput("")
    setTyping(false)
    setError(null)
    setSidebarOpen(false)
  }

  async function deleteSession(id: string) {
    const previous = sessions
    const next = sessions.filter((session) => session.id !== id)
    setSessions(next)
    if (activeId === id) setActiveId(next[0]?.id ?? null)

    try {
      await apiJson(`/chat/sessions/${id}/`, { method: "DELETE" })
    } catch (err) {
      setSessions(previous)
      setError(err instanceof Error ? err.message : "Could not delete that chat.")
    }
  }

  async function send(text?: string, options?: { newChat?: boolean }) {
    const value = (text ?? input).trim()
    if (!value || typing || loading) return

    setError(null)
    setInput("")
    setTyping(true)

    const optimisticId = `local-${Date.now()}`
    const streamId = `stream-${Date.now()}`
    let sid = options?.newChat ? null : activeId

    try {
      if (!sid) {
        const created = await apiJson<Session>("/chat/sessions/", {
          method: "POST",
          body: JSON.stringify({}),
        })
        sid = created.id
        setSessions((prev) => [{ ...created, messages: created.messages ?? [] }, ...prev])
        setActiveId(sid)
      }

      const targetId = sid
      setSessions((prev) =>
        prev.map((session) =>
          session.id !== targetId
            ? session
            : {
                ...session,
                title: session.messages.length === 0 ? value.slice(0, 60) : session.title,
                messages: [
                  ...session.messages,
                  { id: optimisticId, role: "user", content: value },
                  { id: streamId, role: "assistant", content: "" },
                ],
              },
        ),
      )
      setStreamingId(streamId)

      const res = await apiFetch(`/chat/sessions/${targetId}/messages/stream/`, {
        method: "POST",
        body: JSON.stringify({ content: value }),
      })

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}))
        const detail = (data as { detail?: string })?.detail
        throw new Error(typeof detail === "string" ? detail : `Request failed (${res.status})`)
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""
      let received = ""
      let shown = 0
      let frame: number | null = null
      let lastFrame = 0
      let doneEvent: StreamEvent | null = null
      let finished = false

      const applyContent = (text: string) => {
        setSessions((prev) =>
          prev.map((session) =>
            session.id !== targetId
              ? session
              : {
                  ...session,
                  messages: session.messages.map((message) =>
                    message.id === streamId ? { ...message, content: text } : message,
                  ),
                },
          ),
        )
      }

      const finalize = (event: StreamEvent) => {
        if (finished) return
        finished = true
        if (frame !== null) cancelAnimationFrame(frame)
        frame = null
        const userMessage = event.user_message as Message
        const assistantMessage = event.assistant_message as Message
        setSessions((prev) =>
          prev.map((session) =>
            session.id !== targetId
              ? session
              : {
                  ...session,
                  title: event.session?.title || session.title,
                  messages: [
                    ...session.messages.filter(
                      (message) => message.id !== optimisticId && message.id !== streamId,
                    ),
                    userMessage,
                    assistantMessage,
                  ],
                },
          ),
        )
        setStreamingId(null)
        setTyping(false)
      }

      // Reveal the streamed text one letter at a time; backlog is drained smoothly so it
      // never looks like it appeared all at once, without touching how it was generated.
      const pump = (timestamp: number) => {
        frame = null
        if (finished) return
        if (!lastFrame) lastFrame = timestamp
        const elapsed = Math.min(0.05, Math.max(0.001, (timestamp - lastFrame) / 1000))
        lastFrame = timestamp
        const remaining = received.length - shown
        if (remaining > 0) {
          const catchUp = doneEvent ? 0.6 : 1.5
          const perSecond = Math.max(70, remaining / catchUp)
          const step = Math.max(1, Math.round(perSecond * elapsed))
          shown = Math.min(received.length, shown + step)
          applyContent(received.slice(0, shown))
        }
        if (shown < received.length) {
          frame = requestAnimationFrame(pump)
        } else if (doneEvent) {
          finalize(doneEvent)
        }
      }

      const schedule = () => {
        if (frame === null && !finished) frame = requestAnimationFrame(pump)
      }

      const handleEvent = (event: StreamEvent) => {
        if (event.type === "chunk" && typeof event.content === "string") {
          received += event.content
          schedule()
        } else if (event.type === "done" && event.user_message && event.assistant_message) {
          doneEvent = event
          if (shown >= received.length) finalize(event)
          else schedule()
        } else if (event.type === "error") {
          throw new Error(event.detail || "TraitenceAI could not respond.")
        }
      }

      try {
        while (true) {
          const { value: chunk, done } = await reader.read()
          if (done) break
          buffer += decoder.decode(chunk, { stream: true })
          const parts = buffer.split("\n")
          buffer = parts.pop() ?? ""
          for (const part of parts) {
            if (part.trim()) handleEvent(JSON.parse(part) as StreamEvent)
          }
        }
        buffer += decoder.decode()
        if (buffer.trim()) handleEvent(JSON.parse(buffer) as StreamEvent)

        if (!doneEvent) throw new Error("The response was interrupted. Please try again.")
      } catch (err) {
        if (frame !== null) cancelAnimationFrame(frame)
        frame = null
        finished = true
        throw err
      }
    } catch (err) {
      setSessions((prev) =>
        prev.map((session) =>
          session.id === sid
            ? {
                ...session,
                messages: session.messages.filter(
                  (message) => message.id !== optimisticId && message.id !== streamId,
                ),
              }
            : session,
        ),
      )
      setError(err instanceof Error ? err.message : "TraitenceAI could not respond. Please try again.")
      setStreamingId(null)
      setTyping(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void send()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      void send()
    }
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex h-dvh w-full overflow-hidden bg-background text-foreground font-sans"
    >
      <aside className="hidden w-[272px] shrink-0 flex-col border-r border-border/60 bg-card/40 md:flex">
        <SidebarContent
          sessions={sessions}
          activeId={activeId}
          onNew={newChat}
          onSelect={selectSession}
          onDelete={deleteSession}
        />
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 z-50 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-foreground/30 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={reduce ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32 }}
              className="relative flex h-full w-[85%] max-w-[300px] flex-col border-r border-border/60 bg-card shadow-2xl"
            >
              <SidebarContent
                sessions={sessions}
                activeId={activeId}
                onNew={newChat}
                onSelect={selectSession}
                onDelete={deleteSession}
                onClose={() => setSidebarOpen(false)}
              />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-accent/25 via-accent/5 to-transparent"
        />

        <header className="relative z-10 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/50 px-3 backdrop-blur-xl sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open chats"
              className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-card hover:text-foreground md:hidden"
            >
              <MenuIcon size={20} />
            </button>
            <span className="hidden truncate text-[15px] text-muted-foreground sm:inline">{active?.title}</span>
          </div>
        </header>

        <div ref={scrollRef} data-lenis-prevent className="relative z-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
            {loading ? (
              <div className="flex min-h-[calc(100dvh-14rem)] items-center justify-center text-sm text-muted-foreground">
                Loading your chats…
              </div>
            ) : messages.length === 0 ? (
              <EmptyState onPick={send} reduce={reduce} />
            ) : (
              <div className="flex flex-col gap-5">
                {messages.map((message) =>
                  message.id === streamingId && !message.content ? null : (
                    <MessageBubble
                      key={message.id}
                      message={message}
                      reduce={reduce}
                      streaming={message.id === streamingId}
                    />
                  ),
                )}
                {typing && !messages.some((message) => message.id === streamingId && message.content) && (
                  <TypingBubble reduce={reduce} />
                )}
              </div>
            )}
          </div>
        </div>

        <div className="relative z-10 shrink-0 px-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-2 sm:px-6">
          <div className="mx-auto w-full max-w-3xl">
            {error && (
              <p role="alert" className="mb-2 text-center text-sm text-red-600">
                {error}
              </p>
            )}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/80 p-2 shadow-[0_10px_40px_-12px_rgba(20,24,21,0.25)] backdrop-blur-xl"
            >
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask TraitenceAI anything…"
                className="max-h-[200px] min-h-[40px] flex-1 resize-none bg-transparent py-2.5 pl-2 pr-1 text-base leading-relaxed outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing || loading}
                aria-label="Send message"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUp size={18} />
              </button>
            </form>
            <p className="mt-2 text-center text-xs leading-relaxed text-muted-foreground">
              TraitenceAI can make mistakes. It&apos;s not a clinical diagnosis.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function SidebarContent({
  sessions,
  activeId,
  onNew,
  onSelect,
  onDelete,
  onClose,
}: {
  sessions: Session[]
  activeId: string | null
  onNew: () => void
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onClose?: () => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="relative flex h-16 items-center justify-center px-3">
        <span className="truncate text-2xl font-semibold tracking-tight">TraitenceAI</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chats"
            className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onNew}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-[15px] font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <Plus size={18} /> New chat
        </button>
      </div>

      <div data-lenis-prevent className="mt-5 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
        <p className="px-2 pb-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Recent</p>
        <div className="flex flex-col gap-0.5">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={cn(
                "group flex items-center gap-1 rounded-xl pr-1 transition-colors",
                session.id === activeId ? "bg-accent/40" : "hover:bg-card",
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(session.id)}
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[15px] transition-colors",
                  session.id === activeId
                    ? "text-foreground"
                    : "text-muted-foreground group-hover:text-foreground",
                )}
              >
                <MessageSquare size={16} className="shrink-0 opacity-70" />
                <span className="truncate">{session.title}</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(session.id)}
                aria-label={`Delete ${session.title}`}
                className="flex size-7 shrink-0 items-center justify-center rounded-lg text-transparent transition-colors hover:bg-background hover:text-foreground group-hover:text-muted-foreground"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function renderMarkdownInline(text: string) {
  const pattern = /(\*\*[\s\S]+?\*\*|\*(?!\*)[^\s*](?:[^*\n]*[^\s*])?\*)/g
  return text.split(pattern).map((part, index) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>
    }
    return part
  })
}

function StreamCursor({ reduce }: { reduce: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="ml-0.5 inline-block h-4 w-0.5 rounded-full bg-current align-text-bottom"
      animate={reduce ? undefined : { opacity: [1, 0.2, 1] }}
      transition={reduce ? undefined : { duration: 1, repeat: Infinity, ease: "easeInOut" }}
    />
  )
}

function MessageBubble({
  message,
  reduce,
  streaming = false,
}: {
  message: Message
  reduce: boolean
  streaming?: boolean
}) {
  const isUser = message.role === "user"

  if (!isUser) {
    const paragraphs = message.content.split(/\n{2,}/)
    return (
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="w-full"
      >
        <div className="space-y-3 text-base leading-7 text-foreground">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-wrap break-words">
              {renderMarkdownInline(paragraph)}
              {streaming && index === paragraphs.length - 1 && <StreamCursor reduce={reduce} />}
            </p>
          ))}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="flex w-full justify-end gap-3"
    >
      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-lg rounded-br-sm bg-primary px-4 py-3 text-base leading-relaxed text-primary-foreground sm:max-w-[75%]">
        {renderMarkdownInline(message.content)}
      </div>
    </motion.div>
  )
}

function TypingBubble({ reduce }: { reduce: boolean }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % LOADING_WORDS.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div role="status" aria-live="polite" className="flex w-full items-center">
      <motion.p
        key={LOADING_WORDS[index]}
        initial={reduce ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="text-sm text-muted-foreground"
      >
        {LOADING_WORDS[index]}…
      </motion.p>
    </div>
  )
}

function EmptyState({ onPick, reduce }: { onPick: (text: string) => void; reduce: boolean }) {
  return (
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col items-center justify-center text-center">
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-card shadow-lg ring-1 ring-border/60"
      >
        <Image
          src="/assets/Logo/TraitenceAI.png"
          alt="TraitenceAI logo"
          width={56}
          height={56}
          className="size-full object-cover"
        />
      </motion.div>
      <motion.h1
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="mt-5 text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
      >
        How can I help you understand yourself?
      </motion.h1>
      <div className="mt-7 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
        {SUGGESTIONS.map(({ icon: Icon, label }, i) => (
          <motion.button
            key={label}
            type="button"
            onClick={() => onPick(label)}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 px-4 py-3 text-left text-[15px] transition-colors hover:border-border hover:bg-card"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <Icon size={18} />
            </span>
            <span className="font-medium">{label}</span>
            <ArrowUp
              size={16}
              className="ml-auto shrink-0 rotate-45 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </motion.button>
        ))}
      </div>
    </div>
  )
}
