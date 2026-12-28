"use client"

import { motion } from "motion/react"
import { useEffect, useState, type CSSProperties } from "react"
import { MorphBlob } from "../morph-blob"

function ArtImage({ src, alt, seed, className }: { src?: string | null; alt: string; seed: number; className?: string }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [src])
  if (!src || broken) return <MorphBlob seed={seed} className={className ?? "h-full w-full opacity-80"} />
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className ?? "absolute inset-0 h-full w-full object-cover"} onError={() => setBroken(true)} />
}

async function resolveWikiImage(candidates: (string | null | undefined)[]): Promise<string | null> {
  const names = [...new Set(candidates.map((value) => (value || "").trim()).filter(Boolean))]
  for (const name of names) {
    const queries = [name]
    if (name.toLowerCase().startsWith("the ")) queries.push(name.slice(4))
    for (const query of queries) {
      try {
        const searchUrl =
          "https://en.wikipedia.org/w/api.php?action=query&generator=search" +
          "&gsrnamespace=0&gsrlimit=5&prop=pageimages&piprop=thumbnail" +
          "&pithumbsize=500&pilicense=free&formatversion=2&format=json&origin=*" +
          `&gsrsearch=${encodeURIComponent(query)}`
        const res = await fetch(searchUrl)
        if (res.ok) {
          const json = await res.json()
          const pages: any[] = json?.query?.pages ?? []
          const src = [...pages]
            .sort((a, b) => (a?.index ?? 999) - (b?.index ?? 999))
            .find((page) => typeof page?.thumbnail?.source === "string")?.thumbnail?.source
          if (typeof src === "string" && src) return src
        }
        const titleUrl =
          "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail" +
          "&pithumbsize=500&pilicense=free&redirects=1&formatversion=2&format=json&origin=*" +
          `&titles=${encodeURIComponent(query)}`
        const titleRes = await fetch(titleUrl)
        if (!titleRes.ok) continue
        const titleJson = await titleRes.json()
        const titleSrc = titleJson?.query?.pages?.[0]?.thumbnail?.source
        if (typeof titleSrc === "string" && titleSrc) return titleSrc
      } catch {
        // try the next query
      }
    }
  }
  return null
}

function IdentityImage({ src, names, alt, seed, className }: { src?: string | null; names: (string | null | undefined)[]; alt: string; seed: number; className?: string }) {
  const namesKey = names.map((value) => value?.trim() ?? "").join("\u0000")
  const [resolved, setResolved] = useState<string | null>(src ?? null)
  useEffect(() => {
    let active = true
    setResolved(src ?? null)
    if (!src && namesKey.trim()) {
      void resolveWikiImage(namesKey.split("\u0000").filter(Boolean)).then((url) => {
        if (active && url) setResolved(url)
      })
    }
    return () => {
      active = false
    }
  }, [src, namesKey])
  return <ArtImage src={resolved} alt={alt} seed={seed} className={className} />
}

export function IdentitySection({
  archetype,
  historical,
  seed,
  accent,
  soft,
}: {
  archetype?: any
  historical?: any
  seed: number
  accent: string
  soft: string
}) {
  const archetypeResonance =
    archetype?.resonance ||
    archetype?.guide_why ||
    archetype?.relative_note ||
    archetype?.description ||
    ""
  const historicalResonance =
    historical?.resonance ||
    historical?.guide_why ||
    historical?.connection ||
    historical?.story ||
    ""

  return (archetype || historical) ? (
    <section aria-labelledby="identity-title" className="grid gap-5 lg:grid-cols-2" style={{ "--module-accent": accent, "--module-soft": soft } as CSSProperties}>
      {archetype ? (
        <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="viz-card group h-full overflow-hidden rounded-3xl bg-card">
          <div className="grid h-full gap-0 md:min-h-[420px] md:grid-cols-[minmax(0,240px)_1fr]">
            <div className="relative h-full min-h-[300px] overflow-hidden bg-[color:var(--module-soft)]">
              <IdentityImage src={archetype.image_url} names={[archetype.image_query, archetype.name]} alt={archetype.name || "Archetype"} seed={seed + 11} className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10" />
            </div>
            <div className="flex h-full flex-col gap-3 p-6 md:p-7">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Your archetype{archetype.theme ? ` · ${archetype.theme}` : ""}</p>
              <h2 id="identity-title" className="text-3xl font-semibold tracking-tight">{archetype.name}</h2>
              {archetype.tagline ? <p className="text-base font-medium" style={{ color: accent }}>{archetype.tagline}</p> : null}
              {archetypeResonance ? (
                <div className="mt-1 rounded-2xl bg-background/70 p-4">
                  <p className="text-sm leading-relaxed text-foreground/90">{archetypeResonance}</p>
                </div>
              ) : null}
              <p className="mt-auto pt-2 text-xs leading-relaxed text-muted-foreground/80">{archetype.disclaimer || "A symbolic narrative based on this attempt; not a validated personality type."}</p>
            </div>
          </div>
        </motion.article>
      ) : <div />}
      {historical ? (
        <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="viz-card group h-full overflow-hidden rounded-3xl bg-card">
          <div className="grid h-full gap-0 md:min-h-[420px] md:grid-cols-[minmax(0,240px)_1fr]">
            <div className="relative h-full min-h-[300px] overflow-hidden bg-[color:var(--module-soft)]">
              <IdentityImage src={historical.image_url} names={[historical.name]} alt={historical.name || "Historical figure"} seed={seed + 29} className="absolute inset-0 h-full w-full object-cover object-[50%_22%] grayscale-[12%] transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10" />
            </div>
            <div className="flex h-full flex-col gap-3 p-6 md:p-7">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Historical lens{historical.role ? ` · ${historical.role}` : ""}</p>
              <h3 className="text-3xl font-semibold tracking-tight">{historical.name}</h3>
              {historicalResonance ? (
                <div className="mt-1 rounded-2xl bg-background/70 p-4">
                  <p className="text-sm leading-relaxed text-foreground/90">{historicalResonance}</p>
                </div>
              ) : null}
              <p className="mt-auto pt-2 text-xs leading-relaxed text-muted-foreground/80">{historical.disclaimer || "Historical illustration only; not evidence of similarity, diagnosis, or endorsement."}</p>
            </div>
          </div>
        </motion.article>
      ) : <div />}
    </section>
  ) : null
}
