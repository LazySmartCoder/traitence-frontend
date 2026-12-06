import Link from "next/link"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export default function CoursesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <p className="text-sm text-muted-foreground">Traitence</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight md:text-6xl">Courses</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">Courses will appear here. For now, explore your assessments and reports.</p>
        <Link href="/assessments" className="mt-8 inline-flex rounded-full bg-foreground px-6 py-3 font-medium text-background">Browse assessments</Link>
      </main>
      <SiteFooter />
    </>
  )
}
