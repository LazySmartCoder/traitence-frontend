"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { ArrowUp, ArrowUpRight, Lock, MessageSquare, Plus, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

type Role = "user" | "assistant"
type Message = { role: Role; content: string }
type Phase = "typing" | "thinking" | "answered"

const DEMOS = [
  {
    label: "Relationship score",
    prompt: "Tell me if I should date her based on my relationship score",
    answer:
      "Your relationship score shows patterns in how you connect — not whether one specific person is right for you. Your results lean toward honesty, consistency and steady communication. Use that as a filter: does this relationship feel mutual, calm, and easy to be yourself in? The score can guide the conversation; the decision stays yours.",
  },
  {
    label: "Career direction",
    prompt: "Which career path is best for me according to my scores and assessment answers",
    answer:
      "Across your reports, your strongest signals are analytical thinking, openness and follow-through. Work that blends problem-solving with autonomy — product, research, data or strategy — tends to fit that pattern. Want me to turn this into three concrete paths with next steps?",
  },
  {
    label: "Leadership",
    prompt: "How to improve overall to become a good leader?",
    answer:
      "Your results suggest you lead best through clarity and consistency. Try three habits: set direction in one sentence, give feedback while it's still small, and make space for quieter voices. Leadership is a practice — pick one habit and run it as a two-week experiment.",
  },
] as const

const TYPE_MS = 32
const SEND_PAUSE = 650
const THINK_MS = 1300
const ANSWER_HOLD = 3400

function useSandboxScript(active: boolean, reduce: boolean) {
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(reduce ? DEMOS[0].prompt : "")
  const [messages, setMessages] = useState<Message[]>(
    reduce
      ? [
          { role: "user", content: DEMOS[0].prompt },
          { role: "assistant", content: DEMOS[0].answer },
        ]
      : [],
  )
  const [phase, setPhase] = useState<Phase>(reduce ? "answered" : "typing")

  const demo = DEMOS[index]

  useEffect(() => {
    if (!active || reduce) return

    let cancelled = false
    const timers: number[] = []
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, ms)
        timers.push(timer)
      })

    setTyped("")
    setMessages([])
    setPhase("typing")

    const run = async () => {
      const full = demo.prompt
      for (let i = 1; i <= full.length; i++) {
        if (cancelled) return
        setTyped(full.slice(0, i))
        await wait(TYPE_MS)
      }
      if (cancelled) return
      await wait(SEND_PAUSE)
      if (cancelled) return
      setTyped("")
      setMessages([{ role: "user", content: full }])
      setPhase("thinking")
      await wait(THINK_MS)
      if (cancelled) return
      setMessages([
        { role: "user", content: full },
        { role: "assistant", content: demo.answer },
      ])
      setPhase("answered")
      await wait(ANSWER_HOLD)
      if (cancelled) return
      setIndex((n) => (n + 1) % DEMOS.length)
    }

    void run()

    return () => {
      cancelled = true
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [active, reduce, index, demo.prompt, demo.answer])

  return { demo, index, typed, messages, phase }
}

export function AiSandbox() {
  const reduce = useReducedMotion() ?? false
  const sectionRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el || active) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [active])

  const { index, typed, messages, phase } = useSandboxScript(active, reduce)

  return (
    <section ref={sectionRef} id="ai" aria-labelledby="ai-title" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[6%] top-12 size-56 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-10 right-[4%] size-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:py-24 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex size-9 items-center justify-center overflow-hidden rounded-xl bg-card ring-1 ring-border/60">
              <Image
                src="/assets/Logo/TraitenceAI.png"
                alt=""
                width={36}
                height={36}
                className="size-full object-cover"
              />
            </span>
            <span className="text-sm font-semibold">TraitenceAI</span>
            <span className="flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent/70 motion-reduce:hidden" />
                <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
              </span>
              Live preview
            </span>
          </div>

          <h2 id="ai-title" className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            Your reports, turned into a conversation.
          </h2>
          <p className="max-w-lg text-pretty leading-relaxed text-muted-foreground">
            TraitenceAI reads your scores and answers, then explains what they mean for real life — relationships,
            career direction, and how to grow. Ask in plain language, get guidance grounded in your results.
          </p>

          <ul className="flex flex-col gap-2">
            {DEMOS.map((demo, i) => (
              <li key={demo.prompt}>
                <div
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border px-4 py-3 transition-colors duration-500",
                    i === index ? "border-primary/25 bg-card shadow-sm" : "border-border/60 bg-card/40",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full transition-colors",
                      i === index ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                    )}
                  >
                    <Sparkles className="size-3.5" aria-hidden="true" />
                  </span>
                  <p
                    className={cn(
                      "text-sm leading-snug transition-colors",
                      i === index ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {demo.prompt}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div>
            <Link
              href="/ai"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              Try TraitenceAI
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative" aria-hidden="true">
          <div className="relative hidden md:block">
            <DesktopSandbox
              index={index}
              typed={typed}
              messages={messages}
              phase={phase}
              reduce={reduce}
            />
          </div>
          <div className="relative md:hidden">
            <MobileSandbox
              typed={typed}
              messages={messages}
              phase={phase}
              reduce={reduce}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

type SandboxViewProps = {
  typed: string
  messages: Message[]
  phase: Phase
  reduce: boolean
}

function DesktopSandbox({ index, typed, messages, phase, reduce }: SandboxViewProps & { index: number }) {
  return (
    <div className="relative overflow-hidden rounded-[1.5rem] border border-border/70 bg-card shadow-[0_40px_90px_-50px_rgba(20,24,21,0.55)]">
      <div className="flex h-9 items-center gap-1.5 border-b border-border/60 bg-secondary/50 px-4">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="mx-auto flex items-center gap-1.5 rounded-md bg-background/70 px-3 py-1 text-[10px] text-muted-foreground">
          <Lock className="size-2.5" aria-hidden="true" />
          traitence.ai/ai
        </span>
        <span className="w-10" />
      </div>

      <div className="flex h-[420px]">
        <aside className="hidden w-40 shrink-0 flex-col border-r border-border/60 bg-card/40 p-2.5 sm:flex">
          <div className="mt-1 flex items-center justify-center gap-1.5 rounded-lg bg-primary px-2 py-1.5 text-[11px] font-medium text-primary-foreground">
            <Plus className="size-3.5" aria-hidden="true" /> New chat
          </div>
          <p className="mt-4 px-1 text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Recent</p>
          <div className="mt-1 flex flex-col gap-0.5">
            {DEMOS.map((demo, i) => (
              <div
                key={demo.label}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-[10.5px] transition-colors",
                  i === index ? "bg-accent/40 text-foreground" : "text-muted-foreground",
                )}
              >
                <MessageSquare className="size-3 shrink-0 opacity-70" aria-hidden="true" />
                <span className="truncate">{demo.label}</span>
              </div>
            ))}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <ChatHeader />
          <ChatThread messages={messages} phase={phase} reduce={reduce} />
          <PromptBar typed={typed} phase={phase} />
        </div>
      </div>
    </div>
  )
}

function MobileSandbox({ typed, messages, phase, reduce }: SandboxViewProps) {
  return (
    <div className="relative mx-auto w-full max-w-[290px]">
      <div className="relative overflow-hidden rounded-[2.5rem] border-[7px] border-foreground/85 bg-card shadow-[0_30px_70px_-30px_rgba(20,24,21,0.5)]">
        <div className="absolute left-1/2 top-1.5 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-foreground/85" />
        <div className="flex h-[520px] flex-col bg-background pt-6">
          <ChatHeader compact />
          <ChatThread messages={messages} phase={phase} reduce={reduce} compact />
          <PromptBar typed={typed} phase={phase} compact />
        </div>
      </div>
    </div>
  )
}

function AiAvatar({ size = 24 }: { size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card ring-1 ring-border/60"
      style={{ width: size, height: size }}
    >
      <Image
        src="/assets/Logo/TraitenceAI.png"
        alt=""
        width={size}
        height={size}
        className="size-full object-cover"
      />
    </span>
  )
}

function ChatHeader({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-3 backdrop-blur",
        compact ? "h-11" : "h-12",
      )}
    >
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent/70 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-primary" />
      </span>
      <span className="text-xs font-semibold">TraitenceAI</span>
      <span className="ml-auto rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
        Preview
      </span>
    </div>
  )
}

type ChatThreadProps = {
  messages: Message[]
  phase: Phase
  reduce: boolean
  compact?: boolean
}

function ChatThread({ messages, phase, reduce, compact = false }: ChatThreadProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" })
  }, [messages, phase, reduce])

  return (
    <div ref={ref} data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4">
      {messages.length === 0 && phase !== "thinking" ? (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <AiAvatar size={compact ? 32 : 38} />
          <p className="mt-3 max-w-[16rem] text-[11px] leading-relaxed text-muted-foreground">
            Ask anything about your reports — TraitenceAI will answer using your results.
          </p>
        </div>
      ) : (
        <div className={cn("flex flex-col", compact ? "gap-2.5" : "gap-3")}>
          {messages.map((message, i) => (
            <Bubble key={`${message.role}-${i}`} message={message} reduce={reduce} compact={compact} />
          ))}
          {phase === "thinking" && <Thinking reduce={reduce} compact={compact} />}
        </div>
      )}
    </div>
  )
}

function Bubble({ message, reduce, compact }: { message: Message; reduce: boolean; compact: boolean }) {
  const isUser = message.role === "user"
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn("flex gap-2", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && <AiAvatar size={compact ? 22 : 26} />}
      <p
        className={cn(
          "whitespace-pre-wrap rounded-2xl leading-relaxed shadow-sm",
          compact ? "max-w-[85%] px-3 py-2 text-[11.5px]" : "max-w-[82%] px-3.5 py-2.5 text-[12px]",
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm border border-border/60 bg-card text-card-foreground",
        )}
      >
        {message.content}
      </p>
    </motion.div>
  )
}

function Thinking({ reduce, compact }: { reduce: boolean; compact: boolean }) {
  return (
    <div className="flex gap-2">
      <AiAvatar size={compact ? 22 : 26} />
      <div
        className={cn(
          "flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-border/60 bg-card shadow-sm",
          compact ? "px-3 py-3" : "px-3.5 py-3.5",
        )}
      >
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

function PromptBar({ typed, phase, compact = false }: { typed: string; phase: Phase; compact?: boolean }) {
  return (
    <div className={cn("shrink-0", compact ? "p-2.5" : "p-3")}>
      <div
        className={cn(
          "flex items-end gap-2 rounded-2xl border border-border/70 bg-card shadow-sm",
          compact ? "p-1.5" : "p-2",
        )}
      >
        <div className={cn("min-w-0 flex-1 px-1.5 py-1.5 leading-snug", compact ? "text-[11.5px]" : "text-[12px]")}>
          {typed ? (
            <span className="text-foreground">
              {typed}
              {phase === "typing" && <Caret />}
            </span>
          ) : (
            <span className="text-muted-foreground">Ask TraitenceAI anything…</span>
          )}
        </div>
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
            compact ? "size-7" : "size-8",
          )}
        >
          <ArrowUp className={compact ? "size-3.5" : "size-4"} aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}

function Caret() {
  return (
    <span
      className="ml-0.5 inline-block h-3.5 w-0.5 translate-y-0.5 animate-pulse bg-foreground align-middle motion-reduce:animate-none"
      aria-hidden="true"
    />
  )
}
