import { SiteFooter, SiteHeader } from "@/components/site-header"
import { ProfileView } from "@/components/profile/profile-view"

export default function ProfileIndex() {
  return (
    <>
      <SiteHeader />
      <main><ProfileView /></main>
      <SiteFooter />
    </>
  )
}
