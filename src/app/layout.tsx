import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import './globals.css'
import NavbarWrapper from '@/components/layout/NavbarWrapper'
import Footer from '@/components/layout/Footer'
import SearchWrapper from '@/components/layout/SearchWrapper'
import CookieBanner from '@/components/ui/CookieBanner'
import ConditionalGA from '@/components/ui/ConditionalGA'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-display',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-sans',
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export const metadata: Metadata = {
  title: 'IMMAGINARE · Note di Percorso',
  description:
    'Riflessioni filosofiche, teologiche ed esistenziali di un sacerdote. Note di percorso scritte a sentimento, senza cadenza fissa.',
  icons: { icon: '/favicon.svg' },
  metadataBase: new URL(SITE_URL),
  openGraph: {
    siteName: 'IMMAGINARE',
    locale: 'it_IT',
    type: 'website',
    title: 'IMMAGINARE · Note di Percorso',
    description: 'Riflessioni filosofiche, teologiche ed esistenziali di un sacerdote. Note di percorso scritte a sentimento, senza cadenza fissa.',
    url: `${SITE_URL}/`,
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'IMMAGINARE · Note di Percorso' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IMMAGINARE · Note di Percorso',
    description: 'Riflessioni filosofiche, teologiche ed esistenziali di un sacerdote. Note di percorso scritte a sentimento, senza cadenza fissa.',
  },
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'IMMAGINARE',
  url: SITE_URL,
  publisher: {
    '@type': 'Person',
    '@id': `${SITE_URL}/biografia/`,
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE_URL}/articoli/?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="it" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="bg-paper text-ink min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <CookieBanner />
        <ConditionalGA measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ''} />
        <NavbarWrapper />
        <SearchWrapper />
        <main className="flex-1 pt-[62px]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
