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
      <main className="mx-auto flex max-w-3xl flex-col gap-5 px-5 pt-2 pb-8 md:pt-4 md:pb-10">
        <SessionGate>
          <ProfileEditor />
        </SessionGate>
      </main>
      <SiteFooter />
    </>
  )
}
