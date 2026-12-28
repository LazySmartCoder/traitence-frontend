import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, CalendarDays } from "lucide-react"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { articleDate, getArticle } from "@/lib/articles"

const SITE_URL = "https://traitence.me"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticle(slug)
  if (!article) return { title: "Article not found", robots: { index: false, follow: true } }

  const title = article.meta_title || article.title
  const description = article.meta_description || article.excerpt
  const canonical = article.blog_url || `/articles/${encodeURIComponent(article.slug)}`
  const image = article.featured_image || "/assets/Logo/LogoCircle.png"

  return {
    title,
    description,
    keywords: article.keywords,
    alternates: { canonical },
    openGraph: {
      type: "article",
      siteName: "Traitence",
      title,
      description,
      url: canonical,
      publishedTime: article.published_at || undefined,
      authors: article.author ? [article.author] : undefined,
      images: [{ url: image, alt: article.title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getArticle(slug)
  if (!article) notFound()

  const articleUrl = article.blog_url || `${SITE_URL}/articles/${encodeURIComponent(article.slug)}`
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.meta_description || article.excerpt,
    articleBody: article.body,
    keywords: article.keywords,
    author: article.author ? { "@type": "Person", name: article.author } : { "@type": "Organization", name: "Traitence" },
    datePublished: article.published_at || undefined,
    dateModified: article.published_at || undefined,
    image: article.featured_image || undefined,
    mainEntityOfPage: articleUrl,
    publisher: { "@type": "Organization", name: "Traitence", url: SITE_URL },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <SiteHeader />
      <main className="mx-auto min-h-[65vh] max-w-3xl px-5 pt-8 pb-16 md:pt-12 md:pb-24">
        <Link href="/articles" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden="true" size={16} />
          All articles
        </Link>
        <article className="mt-8">
          {article.featured_image && (
            <Image
              src={article.featured_image}
              alt=""
              width={1200}
              height={675}
              unoptimized
              className="mb-8 aspect-[16/9] w-full rounded-3xl object-cover"
            />
          )}
          <header className="border-b border-border/70 pb-8">
            <p className="text-sm font-medium text-primary">Traitence journal</p>
            <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight md:text-5xl">{article.title}</h1>
            {article.excerpt && <p className="mt-5 text-pretty text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>}
            {(article.author || article.published_at) && (
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {article.author && <span>By {article.author}</span>}
                {article.published_at && (
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays aria-hidden="true" size={15} />
                    {articleDate(article.published_at)}
                  </span>
                )}
              </div>
            )}
          </header>
          <div className="mt-8 whitespace-pre-line text-base leading-8 text-foreground">
            {article.body}
          </div>
          {article.keywords.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Article topics">
              {article.keywords.map((keyword) => (
                <li key={keyword} className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
                  {keyword}
                </li>
              ))}
            </ul>
          )}
        </article>
      </main>
      <SiteFooter />
    </>
  )
}
