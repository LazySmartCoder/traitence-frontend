import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight, BookOpen, CalendarDays } from "lucide-react"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { articleDate, articleHref, getArticles } from "@/lib/articles"

const DESCRIPTION =
  "Explore practical, research-informed articles on self-awareness, mental growth, wellbeing and personal development."
const SITE_URL = "https://traitence.me"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Articles",
  description: DESCRIPTION,
  alternates: { canonical: "/articles" },
  openGraph: {
    type: "website",
    siteName: "Traitence",
    title: "Articles | Traitence",
    description: DESCRIPTION,
    url: "/articles",
  },
  robots: { index: true, follow: true },
}

export default async function ArticlesPage() {
  const articles = await getArticles()
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Traitence Articles",
    description: DESCRIPTION,
    url: `${SITE_URL}/articles`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: article.blog_url || `${SITE_URL}/articles/${encodeURIComponent(article.slug)}`,
        name: article.title,
      })),
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <SiteHeader />
      <main className="mx-auto min-h-[65vh] max-w-6xl px-5 pt-8 pb-16 md:pt-12 md:pb-24">
        <div className="mb-10 max-w-3xl space-y-4 md:mb-14">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            <BookOpen aria-hidden="true" size={17} />
            Traitence journal
          </p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">Articles for a clearer understanding of yourself.</h1>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">{DESCRIPTION}</p>
        </div>

        {articles.length ? (
          <section aria-label="Published articles" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => {
              const href = articleHref(article)
              const content = (
                <>
                  {article.featured_image && (
                    <Image
                      src={article.featured_image}
                      alt=""
                      width={800}
                      height={450}
                      unoptimized
                      className="mb-5 aspect-[16/9] w-full rounded-2xl object-cover"
                    />
                  )}
                  <span className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                    <BookOpen aria-hidden="true" size={21} />
                  </span>
                  <h2 className="text-xl font-semibold tracking-tight group-hover:text-primary">{article.title}</h2>
                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
                  {article.published_at && (
                    <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarDays aria-hidden="true" size={14} />
                      {articleDate(article.published_at)}
                    </p>
                  )}
                  {article.keywords.length > 0 && (
                    <ul className="mt-5 flex flex-wrap gap-2" aria-label="Article topics">
                      {article.keywords.slice(0, 3).map((keyword) => (
                        <li key={keyword} className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
                          {keyword}
                        </li>
                      ))}
                    </ul>
                  )}
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Read article
                    <ArrowUpRight aria-hidden="true" size={15} />
                  </span>
                </>
              )

              return (
                <article key={article.id} className="rounded-3xl border border-border/70 bg-card/70 p-6 shadow-sm transition-transform hover:-translate-y-1">
                  {article.blog_url ? (
                    <a className="group block h-full" href={href} target="_blank" rel="noreferrer">
                      {content}
                    </a>
                  ) : (
                    <Link className="group block h-full" href={href}>
                      {content}
                    </Link>
                  )}
                </article>
              )
            })}
          </section>
        ) : (
          <section className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
            <BookOpen aria-hidden="true" className="mx-auto text-primary" size={28} />
            <h2 className="mt-4 text-xl font-semibold">New reads are on the way</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Published articles will appear here. In the meantime, explore our free self-discovery assessments.
            </p>
            <Link
              href="/assessments"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
            >
              Explore assessments
              <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
