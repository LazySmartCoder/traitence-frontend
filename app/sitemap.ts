import type { MetadataRoute } from "next"
import { assessments } from "@/lib/assessments"
import { moduleCodeForSlug } from "@/lib/module-codes"

const SITE_URL = "https://traitence.me"

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/assessments`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/courses`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/ai`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/reviews`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/tac`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ]

  const assessmentPages: MetadataRoute.Sitemap = assessments.map((a) => {
    const code = moduleCodeForSlug(a.slug) ?? a.slug
    return {
      url: `${SITE_URL}/assessments/${code}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    }
  })

  return [...staticPages, ...assessmentPages]
}
