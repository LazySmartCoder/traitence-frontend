"use client"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import Link from "next/link"
import Image from "next/image"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  ArrowLeft,
  ArrowUp,
  Brain,
  ChevronDown,
  Compass,
  Menu as MenuIcon,
  MessageSquare,
  Mic,
  Paperclip,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react"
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

const SUGGESTIONS = [
  { icon: Brain, label: "Explain my personality type" },
  { icon: Target, label: "What does my IQ score mean?" },
  { icon: Compass, label: "Help me choose an assessment" },
  { icon: Sparkles, label: "Create a 30-day growth plan" },
]

const INITIAL_SESSIONS: Session[] = [
  { id: "welcome", title: "New chat", messages: [] },
  {
    id: "personality",
    title: "Understanding my personality",
    messages: [
      {
        id: "p1",
        role: "assistant",
        content:
          "Welcome back! I can help you make sense of your personality results. Want me to focus on your strongest traits, or on where you have the most room to grow?",
      },
      { id: "p2", role: "user", content: "My strongest traits, please." },
      {
        id: "p3",
        role: "assistant",
        content:
          "Your standout dimensions tend to cluster around curiosity and conscientiousness — you like exploring ideas, then turning them into a plan. That combination is great for deep, self-directed work.\n\nOne thing worth watching: you may set high internal standards, so celebrate progress before chasing the next milestone.",
      },
    ],
  },
  {
    id: "iq",
    title: "What does my IQ score mean?",
    messages: [
      {
        id: "q1",
        role: "assistant",
        content:
          "A score is a snapshot of how you handled one set of reasoning tasks on a given day — not a verdict on your potential. Want me to break down the sub-scores and what they suggest?",
      },
      { id: "q2", role: "user", content: "Yes, keep it simple." },
      {
        id: "q3",
        role: "assistant",
        content:
          "Think of it as a map, not a ceiling:\n\n• Pattern recognition → spotting structure in new problems\n• Working memory → holding pieces together while you solve\n• Processing speed → how quickly you find a rhythm\n\nYour results are most useful for spotting strengths to lean on and skills to train — not for labelling yourself.",
      },
    ],
  },
  {
    id: "career",
    title: "Career direction help",
    messages: [
      {
        id: "c1",
        role: "assistant",
        content:
          "Let's think about direction. Tell me what kind of work energises you — building, analysing, helping, creating, or leading?",
      },
    ],
  },
]

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return Math.random().toString(36).slice(2)
}

function getReply(prompt: string) {
  const p = prompt.toLowerCase()

  if (/(iq|intelligence|cognitive|reason)/.test(p))
    return "Great question. Your IQ report is best read as a snapshot of how you handled this particular set of reasoning tasks — not a fixed label.\n\nLook for patterns across the sub-scores: strong pattern recognition points toward analytical work, strong working memory helps with complex, multi-step problems, and processing speed shapes how quickly you find your rhythm.\n\nWant me to walk through each sub-score and turn it into a few practical next steps?"

  if (/(personality|trait|who am i|big five|behavio)/.test(p))
    return "Your personality results describe tendencies, not rules. The most useful way to read them is to ask: where do my strongest traits already help me, and where might they trip me up under pressure?\n\nTell me which report you're looking at and I'll translate the top dimensions into day-to-day strengths, watch-outs, and small experiments to try this week."

  if (/(career|job|work|study|purpose|direction)/.test(p))
    return "Let's narrow it down. A direction that fits you usually sits where three things overlap:\n\n1. What energises you\n2. What you're naturally good at\n3. What the world needs from you right now\n\nTell me a bit about the work that makes you lose track of time, and I'll help you map it to concrete paths and next steps."

  if (/(stress|anx|mood|mental|burnout|overwhelm|sad|lonely)/.test(p))
    return "Thanks for trusting me with that. I'm a self-discovery guide rather than a clinician, so I'll stick to what tends to help: naming the feeling, shrinking the next step, and protecting your basics — sleep, movement, and people who recharge you.\n\nIf things feel heavy or persistent, please reach out to a qualified professional. In the meantime, tell me what's weighing on you most and we'll take it one piece at a time."

  if (/(assessment|test|quiz|start|take)/.test(p))
    return "You've got 20 free, research-informed assessments across intelligence, personality, psychology, behaviour and mental strength.\n\nIf you're new, start with the personality or IQ assessment — they give the richest report and make a great starting point. Want a recommendation based on what you're trying to understand about yourself?"

  return "That's a great thing to explore. Here's how I'd approach it: get specific about what you actually want to understand, then find the one or two signals that would tell you you're on the right track.\n\nTell me a little more and I'll turn it into a focused, step-by-step plan. (I'm a front-end preview for now, so I'm running on thoughtfully scripted replies until I'm connected to your live reports.)"
}

export function AiChat() {
  const reduce = useReducedMotion() ?? false
  const [sessions, setSessions] = useState<Session[]>(() =>
    INITIAL_SESSIONS.map((session) => ({ ...session, messages: [...session.messages] })),
  )
  const [activeId, setActiveId] = useState("welcome")
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const timers = useRef<number[]>([])

  const active = sessions.find((session) => session.id === activeId) ?? sessions[0]
  const messages = active?.messages ?? []

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" })
  }, [messages, typing, reduce])

  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = "auto"
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`
  }, [input])

  function newChat() {
    const current = sessions.find((session) => session.id === activeId)
    if (current && current.messages.length === 0) {
      setSidebarOpen(false)
      textareaRef.current?.focus()
      return
    }
    const id = uid()
    setSessions((prev) => [{ id, title: "New chat", messages: [] }, ...prev])
    setActiveId(id)
    setInput("")
    setTyping(false)
    setSidebarOpen(false)
    requestAnimationFrame(() => textareaRef.current?.focus())
  }

  function selectSession(id: string) {
    setActiveId(id)
    setInput("")
    setTyping(false)
    setSidebarOpen(false)
  }

  function deleteSession(id: string) {
    const next = sessions.filter((session) => session.id !== id)
    if (next.length === 0) {
      const fresh: Session = { id: uid(), title: "New chat", messages: [] }
      setSessions([fresh])
      setActiveId(fresh.id)
      return
    }
    setSessions(next)
    if (activeId === id) setActiveId(next[0].id)
  }

  function send(text?: string) {
    const value = (text ?? input).trim()
    if (!value || typing) return

    const sid = activeId
    const userMessage: Message = { id: uid(), role: "user", content: value }

    setSessions((prev) => {
      const exists = prev.some((session) => session.id === sid)
      const base = exists
        ? prev
        : [{ id: sid, title: value.slice(0, 42), messages: [] as Message[] }, ...prev]
      return base.map((session) =>
        session.id === sid
          ? {
              ...session,
              title: session.messages.length === 0 ? value.slice(0, 42) : session.title,
              messages: [...session.messages, userMessage],
            }
          : session,
      )
    })

    setInput("")
    setTyping(true)

    const reply = getReply(value)
    const timer = window.setTimeout(
      () => {
        setSessions((prev) =>
          prev.map((session) =>
            session.id === sid
              ? { ...session, messages: [...session.messages, { id: uid(), role: "assistant", content: reply }] }
              : session,
          ),
        )
        setTyping(false)
      },
      1000 + Math.random() * 800,
    )
    timers.current.push(timer)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      send()
    }
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex h-dvh w-full overflow-hidden bg-background text-foreground"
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
            <div className="flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1.5">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent/70" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              <span className="text-sm font-medium">TraitenceAI</span>
              <ChevronDown size={14} className="text-muted-foreground" />
            </div>
            <span className="hidden truncate text-sm text-muted-foreground sm:inline">{active?.title}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={newChat}
              aria-label="New chat"
              className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            >
              <Plus size={18} />
            </button>
            <Link
              href="/"
              aria-label="Back to Traitence"
              className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            >
              <ArrowLeft size={18} />
            </Link>
          </div>
        </header>

        <div ref={scrollRef} data-lenis-prevent className="relative z-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
            {messages.length === 0 ? (
              <EmptyState onPick={send} reduce={reduce} />
            ) : (
              <div className="flex flex-col gap-5">
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} reduce={reduce} />
                ))}
                {typing && <TypingBubble reduce={reduce} />}
              </div>
            )}
          </div>
        </div>

        <div className="relative z-10 shrink-0 px-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-2 sm:px-6">
          <div className="mx-auto w-full max-w-3xl">
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-1.5 rounded-[26px] border border-border/70 bg-card/80 p-2 shadow-[0_10px_40px_-12px_rgba(20,24,21,0.25)] backdrop-blur-xl"
            >
              <button
                type="button"
                aria-label="Attach a file"
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Paperclip size={18} />
              </button>
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask TraitenceAI anything…"
                className="max-h-[200px] min-h-[40px] flex-1 resize-none bg-transparent px-1 py-2.5 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                aria-label="Use voice"
                className="hidden size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:flex"
              >
                <Mic size={18} />
              </button>
              <button
                type="submit"
                disabled={!input.trim() || typing}
                aria-label="Send message"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUp size={18} />
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
              TraitenceAI is a preview and can make mistakes. It&apos;s not a clinical diagnosis.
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
  activeId: string
  onNew: () => void
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onClose?: () => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between gap-2 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-card ring-1 ring-border/60">
            <Image
              src="/assets/Logo/TraitenceAI.png"
              alt=""
              width={32}
              height={32}
              className="size-full object-cover"
            />
          </span>
          <span className="truncate text-sm font-semibold tracking-tight">TraitenceAI</span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chats"
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onNew}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <Plus size={16} /> New chat
        </button>
      </div>

      <div data-lenis-prevent className="mt-5 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
        <p className="px-2 pb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Recent</p>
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
                  "flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-colors",
                  session.id === activeId
                    ? "text-foreground"
                    : "text-muted-foreground group-hover:text-foreground",
                )}
              >
                <MessageSquare size={15} className="shrink-0 opacity-70" />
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

      <div className="border-t border-border/60 p-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          <ArrowLeft size={15} /> Back to Traitence
        </Link>
      </div>
    </div>
  )
}

function AssistantAvatar() {
  return (
    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-card ring-1 ring-border/60">
      <Image
        src="/assets/Logo/TraitenceAI.png"
        alt=""
        width={32}
        height={32}
        className="size-full object-cover"
      />
    </span>
  )
}

function MessageBubble({ message, reduce }: { message: Message; reduce: boolean }) {
  const isUser = message.role === "user"

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn("flex w-full gap-3", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && <AssistantAvatar />}
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[15px] leading-relaxed sm:max-w-[75%]",
          isUser
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md border border-border/60 bg-card text-card-foreground shadow-sm",
        )}
      >
        {message.content}
      </div>
    </motion.div>
  )
}

function TypingBubble({ reduce }: { reduce: boolean }) {
  return (
    <div className="flex w-full gap-3">
      <AssistantAvatar />
      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border/60 bg-card px-4 py-4 shadow-sm">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="size-1.5 rounded-full bg-muted-foreground"
            animate={reduce ? undefined : { opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
            transition={reduce ? undefined : { duration: 1, repeat: Infinity, ease: "easeInOut", delay: i * 0.15 }}
          />
        ))}
      </div>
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
          alt=""
          width={56}
          height={56}
          className="size-full object-cover"
        />
      </motion.div>
      <motion.h1
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="mt-5 text-balance text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        How can I help you understand yourself?
      </motion.h1>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14 }}
        className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground"
      >
        Ask about your assessments, personality, career direction, or how to grow. TraitenceAI is your personal guide.
      </motion.p>
      <div className="mt-7 grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-2">
        {SUGGESTIONS.map(({ icon: Icon, label }, i) => (
          <motion.button
            key={label}
            type="button"
            onClick={() => onPick(label)}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 px-4 py-3 text-left text-sm transition-colors hover:border-border hover:bg-card"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <Icon size={16} />
            </span>
            <span className="font-medium">{label}</span>
            <ArrowUp
              size={15}
              className="ml-auto shrink-0 rotate-45 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </motion.button>
        ))}
      </div>
    </div>
  )
}
