import type { Metadata, Viewport } from 'next'
import { Instrument_Sans } from 'next/font/google'
import { ContentProtection } from '@/components/content-protection'
import { NavigationProgress } from '@/components/navigation-progress'
import { Providers } from '@/components/providers'
import { SmoothScroll } from '@/components/smooth-scroll'
import 'lenis/dist/lenis.css'
import './globals.css'

const instrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
})

const SITE_URL = 'https://traitence.me'

const HOME_DESCRIPTION =
  'Traitence is a free self-discovery platform that helps you decode yourself. Take 50+ research-informed assessments across intelligence, personality, psychology, behaviour and mental strength to understand how you think, feel, decide, connect and grow. Get clear, plain-language reports you can share on your résumé or LinkedIn — and let TraitenceAI guide your next step.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Traitence | Decode Yourself',
    template: '%s | Traitence',
  },
  description: HOME_DESCRIPTION,
  keywords: [
    'Traitence',
    'decode yourself',
    'self-discovery assessments',
    'free personality test',
    'free IQ test',
    'emotional intelligence test',
    'research-informed assessments',
    'intelligence test online',
    'personality assessment',
    'psychological profile',
    'behavioural assessment',
    'mental strength test',
    'cognitive ability test',
    'big five personality test',
    'self-awareness tools',
    'personal growth platform',
    'strengths finder',
    'online psychology tests',
    'TraitenceAI',
    'career and life orientation',
  ],
  applicationName: 'Traitence',
  authors: [{ name: 'Traitence', url: SITE_URL }],
  creator: 'Traitence',
  publisher: 'Traitence',
  category: 'Personal development',
  openGraph: {
    type: 'website',
    siteName: 'Traitence',
    title: 'Traitence | Decode Yourself',
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    locale: 'en_US',
    images: [{ url: '/assets/Logo/LogoCircle.png', alt: 'Traitence logo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Traitence | Decode Yourself',
    description: HOME_DESCRIPTION,
    images: ['/assets/Logo/LogoCircle.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#F7F8F5',
  width: 'device-width',
  initialScale: 1,
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Traitence',
      url: SITE_URL,
      logo: `${SITE_URL}/assets/Logo/LogoCircle.png`,
      description:
        'Traitence makes research-informed self-discovery assessments accessible to everyone, helping people understand how they think, feel and grow.',
      sameAs: ['https://creators.traitence.me'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Traitence',
      alternateName: 'Traitence | Decode Yourself',
      url: SITE_URL,
      description: HOME_DESCRIPTION,
      inLanguage: 'en',
      publisher: { '@id': `${SITE_URL}/#organization` },
      hasPart: [
        {
          '@type': 'SiteNavigationElement',
          name: 'TraitenceAI',
          url: `${SITE_URL}/ai`,
          description: 'Your personal AI guide to understanding yourself.',
        },
        {
          '@type': 'SiteNavigationElement',
          name: 'Assessments',
          url: `${SITE_URL}/assessments`,
          description: '50+ free self-discovery tools.',
        },
        {
          '@type': 'SiteNavigationElement',
          name: 'Articles',
          url: `${SITE_URL}/articles`,
          description: 'Guided deep dives into mental growth and wellbeing.',
        },
        {
          '@type': 'SiteNavigationElement',
          name: 'Reviews',
          url: `${SITE_URL}/reviews`,
          description: 'What professionals say about Traitence.',
        },
        {
          '@type': 'SiteNavigationElement',
          name: 'Creators',
          url: 'https://creators.traitence.me',
          description: 'Traitence for creators.',
        },
      ],
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${instrument.variable} bg-background`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
        <ContentProtection />
        <Providers>
          <NavigationProgress />
          <SmoothScroll>{children}</SmoothScroll>
        </Providers>
      </body>
    </html>
  )
}
