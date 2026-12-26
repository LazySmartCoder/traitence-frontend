import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProfileView, type ProfileData } from "@/components/profile-view"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { API_BASE_URL } from "@/lib/api-config"

async function getProfile(username: string): Promise<ProfileData | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/u/${encodeURIComponent(username)}/`, { next: { revalidate: 300 } })
    if (!res.ok) return null
    return (await res.json()) as ProfileData
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params
  const profile = await getProfile(decodeURIComponent(username))
  const robots = { index: false, follow: true } as const
  return profile
    ? { title: `${profile.name} (@${profile.username})`, description: `${profile.name} on Traitence.`, robots }
    : { title: "Profile not found", robots }
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const profile = await getProfile(decodeURIComponent(username))
  if (!profile) notFound()

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-5 pt-3 pb-12 md:pt-4 md:pb-20">
        <ProfileView profile={profile} mode="public" />
      </main>
      <SiteFooter />
    </>
  )
}
