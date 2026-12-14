import type { MetadataRoute } from "next"

const SITE_URL = "https://traitence.me"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/login",
        "/you",
        "/you/",
        "/profile",
        "/profile/",
        "/u/",
        "/assessments/*/take",
        "/assessments/*/results",
        "/assessments/*/payment",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
