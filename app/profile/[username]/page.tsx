import { SiteFooter, SiteHeader } from "@/components/site-header"
import { ProfileView } from "@/components/profile/profile-view"

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  return (
    <>
      <SiteHeader />
      <main><ProfileView username={decodeURIComponent(username)} /></main>
      <SiteFooter />
    </>
  )
}
