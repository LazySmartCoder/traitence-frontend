import type { Metadata } from "next"
import { SessionGate } from "@/components/auth/session-gate"
import { ProfileEditor } from "@/components/profile/profile-editor"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Edit profile",
  robots: { index: false },
}

export default function EditProfilePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-3xl flex-col gap-10 px-5 py-12 md:py-20">
        <SessionGate>
          <ProfileEditor />
        </SessionGate>
      </main>
      <SiteFooter />
    </>
  )
}
