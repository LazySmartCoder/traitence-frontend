import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MODULE_BY_CODE } from "@/lib/module-codes"
import { ModuleRunner } from "@/components/runner/module-runner"

export async function generateMetadata({ params }: { params: Promise<{ moduleCode: string }> }): Promise<Metadata> {
  const { moduleCode } = await params
  const code = moduleCode.toUpperCase()
  const mod = MODULE_BY_CODE[code]
  return mod
    ? {
        title: `${mod.name} (${mod.code})`,
        description: `Take the Traitence ${mod.name} (${mod.code}) assessment — a research-informed, free self-discovery test with a detailed personal report.`,
        alternates: { canonical: `/assessments/${mod.code}` },
        robots: { index: false, follow: true },
      }
    : {}
}

export default async function ModulePage({ params }: { params: Promise<{ moduleCode: string }> }) {
  const { moduleCode } = await params
  const code = moduleCode.toUpperCase()
  const mod = MODULE_BY_CODE[code]
  if (!mod) notFound()
  return <ModuleRunner code={mod.code} name={mod.name} slug={mod.slug} />
}
