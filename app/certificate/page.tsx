import type { Metadata } from "next"
import { Geist_Mono } from "next/font/google"
import { CertificateCard } from "@/components/certificate/certificate-card"
import { CertificatePreviewBar } from "@/components/certificate/print-button"
import "./certificate.css"
import "./print.css"

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Certificate of Completion",
  description: "Traitence Certificate of Completion design preview.",
  robots: { index: false, follow: true },
}

export default function CertificatePage() {
  return (
    <main className={`tc-page ${geistMono.variable}`}>
      <div className="tc-stage">
        <CertificateCard />
      </div>
      <CertificatePreviewBar />
    </main>
  )
}
