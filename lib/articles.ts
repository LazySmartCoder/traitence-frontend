import { API_BASE_URL } from "@/lib/api-config"

export type Article = {
  id: number
  title: string
  slug: string
  body: string
  excerpt: string
  keywords: string[]
  blog_url: string
  meta_title: string
  meta_description: string
  featured_image: string
  author: string
  published_at: string | null
}

export type ArticleSummary = Omit<Article, "body">

export async function getArticles(): Promise<ArticleSummary[]> {
  const response = await fetch(`${API_BASE_URL}/api/articles/`, { cache: "no-store" })
  if (!response.ok) {
    throw new Error(`Could not load articles (${response.status}).`)
  }
  const data = (await response.json()) as { articles: Article[] }
  return data.articles
}

export async function getArticle(slug: string): Promise<Article | null> {
  const response = await fetch(`${API_BASE_URL}/api/articles/${encodeURIComponent(slug)}/`, { cache: "no-store" })
  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`Could not load article (${response.status}).`)
  }
  return (await response.json()) as Article
}

export function articleHref(article: Pick<Article, "blog_url" | "slug">): string {
  return article.blog_url || `/articles/${encodeURIComponent(article.slug)}`
}

export function articleDate(date: string): string {
  return new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(date))
}
