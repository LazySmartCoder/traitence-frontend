import Link from "next/link"

export function Logo() {
  return (
    <Link href="/" className="group flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4">
      <span className="font-sans text-lg font-semibold tracking-tight">traitence</span>
    </Link>
  )
}
