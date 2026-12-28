"use client"

import { Printer } from "lucide-react"

export function CertificatePreviewBar() {
  return (
    <div className="tc-preview-bar" data-print-hide>
      <span className="tc-preview-bar-note">Sample design preview</span>
      <button type="button" className="tc-print-btn" onClick={() => window.print()}>
        <Printer size={14} aria-hidden="true" />
        Print / Save PDF
      </button>
    </div>
  )
}
