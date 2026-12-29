"use client"

import { useId, useMemo, type Ref } from "react"

import { buildQrSvgPath } from "@/lib/qr-code"

const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || "https://traitence.me").replace(/\/+$/, "")

export type CertificateCardProps = {
  recipientName?: string
  assessmentName?: string
  statementDetail?: string
  overallScore?: string
  scoreUnit?: string
  secondaryLabel?: string
  secondaryValue?: string
  secondarySuffix?: string
  completedDate?: string
  credentialLabel?: string
  credentialId?: string
  verifyUrl?: string
  cardRef?: Ref<HTMLElement>
}

export function CertificateCard({
  cardRef,
  recipientName = "Aarav Sharma",
  assessmentName = "Traitence IQ Assessment",
  statementDetail = "an objective evaluation of numerical, deductive, verbal, spatial and abstract reasoning, and pattern recognition.",
  overallScore = "128",
  scoreUnit = "IQ",
  secondaryLabel = "Percentile",
  secondaryValue = "97",
  secondarySuffix = "th",
  completedDate = "18 Dec 2026",
  credentialLabel = "Assessment ID",
  credentialId = "TRC-IQ-2026-8F4A-2D91",
  verifyUrl,
}: CertificateCardProps) {
  const sealArcId = useId().replace(/:/g, "")
  const recipientSize = recipientName.length > 26 ? "3.6cqw" : recipientName.length > 18 ? "4.5cqw" : undefined
  const qrTarget = verifyUrl || `${SITE_ORIGIN}/assessments/verify/${encodeURIComponent(credentialId)}`
  const qr = useMemo(() => buildQrSvgPath(qrTarget), [qrTarget])
  const qrLabel = qrTarget.replace(/^https?:\/\//, "")

  return (
    <article
      ref={cardRef}
      className="tc-certificate"
      aria-label={`Traitence Certificate of Completion awarded to ${recipientName}`}
    >
      <section className="tc-cert-main">
        <div className="tc-cert-head">
          <div className="tc-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/certificate/logo-mark.png" alt="Traitence logo" width={437} height={537} />
            <span className="tc-brand-name">
              <strong>traitence</strong>
              <span>Decode yourself</span>
            </span>
          </div>
        </div>

        <div className="tc-cert-body">
          <p className="tc-eyebrow">Certificate of Completion</p>
          <p className="tc-certifies">This certifies that</p>
          <h1 className="tc-recipient" style={recipientSize ? { fontSize: recipientSize } : undefined}>
            {recipientName}
          </h1>
          <p className="tc-statement">
            has successfully completed the <strong>{assessmentName}</strong> — {statementDetail}
          </p>

          <div className="tc-results">
            <div className="tc-result">
              <span className="tc-result-label">Overall score</span>
              <span className="tc-result-value">
                {overallScore}
                {scoreUnit ? <small>{scoreUnit}</small> : null}
              </span>
            </div>
            <div className="tc-result">
              <span className="tc-result-label">{secondaryLabel}</span>
              <span className="tc-result-value tc-result-value--ordinal">
                {secondaryValue}
                {secondarySuffix ? <small>{secondarySuffix}</small> : null}
              </span>
            </div>
            <div className="tc-result">
              <span className="tc-result-label">Completed</span>
              <span className="tc-result-value tc-result-value--date">{completedDate}</span>
            </div>
          </div>
        </div>

        <div className="tc-cert-foot">
          <div className="tc-signature">
            <p className="tc-publisher">
              <strong>Published by Traitence Research</strong>
              An independent research initiative by Traitence.
            </p>
          </div>
          <div className="tc-meta">
            <span className="tc-result-label">{credentialLabel}</span>
            <p className="tc-meta-id">{credentialId}</p>
            <p className="tc-meta-verify">
              Verify at <strong>traitence.me</strong>
            </p>
          </div>
        </div>
      </section>

      <aside className="tc-cert-band" aria-label="Assessment verification">
        <span className="tc-band-label">Verified assessment</span>

        <div className="tc-seal">
          <svg viewBox="0 0 220 220" role="img" aria-label="Traitence verified assessment seal">
            <defs>
              <path
                id={sealArcId}
                d="M 110 110 m -88 0 a 88 88 0 1 1 176 0 a 88 88 0 1 1 -176 0"
                fill="none"
              />
            </defs>
            <circle
              cx="110"
              cy="110"
              r="106"
              fill="none"
              stroke="#bce8a3"
              strokeOpacity="0.55"
              strokeWidth="2.6"
              strokeDasharray="1 6.6"
              strokeLinecap="round"
            />
            <text
              fill="#bce8a3"
              style={{ fontFamily: "var(--tc-sans)" }}
              fontSize="13.2"
              fontWeight="600"
              letterSpacing="2.2"
            >
              <textPath href={`#${sealArcId}`} textLength={540} lengthAdjust="spacing">
                TRAITENCE · VERIFIED ASSESSMENT · DECODE YOURSELF ·
              </textPath>
            </text>
            <circle
              cx="110"
              cy="110"
              r="75"
              fill="none"
              stroke="#f7f8f5"
              strokeOpacity="0.3"
              strokeWidth="0.9"
            />
            <circle cx="110" cy="110" r="63" fill="#ffffff" />
            <image
              href="/assets/certificate/logo-mark.png"
              x="80.7"
              y="74"
              width="58.6"
              height="72"
              preserveAspectRatio="xMidYMid meet"
            />
          </svg>
        </div>

        <figure className="tc-band-verify">
          <div className="tc-qr-tile">
            <svg viewBox={`0 0 ${qr.size} ${qr.size}`} role="img" aria-label={`QR code linking to ${qrTarget}`}>
              <path fill="#16241c" d={qr.path} />
            </svg>
          </div>
          <figcaption className="tc-qr-caption">
            <span>Scan to verify</span>
            <strong style={{ fontSize: "0.76cqw", letterSpacing: 0, overflowWrap: "anywhere" }}>{qrLabel}</strong>
          </figcaption>
        </figure>

        <p className="tc-band-legal">
          Scientifically informed assessments
          <br />© 2026 Traitence
        </p>
      </aside>
    </article>
  )
}
