import type { Metadata, Viewport } from 'next'
import { Instrument_Sans } from 'next/font/google'
import { Providers } from '@/components/providers'
import { SmoothScroll } from '@/components/smooth-scroll'
import 'lenis/dist/lenis.css'
import './globals.css'

const instrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Traitence — Free, research-informed self-discovery assessments',
    template: '%s · Traitence',
  },
  description:
    'Understand how you think, feel and behave. 20 free, research-informed assessments across intelligence, personality, psychology, behaviour and mental strength — with detailed personal reports.',
  icons: {
    icon: [{ url: '/assets/Logo/Logo%20NOBG.png', type: 'image/png' }],
    apple: '/assets/Logo/Logo%20NOBG.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#F7F8F5',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${instrument.variable} bg-background`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Providers>
          <SmoothScroll>{children}</SmoothScroll>
        </Providers>
      </body>
    </html>
  )
}
