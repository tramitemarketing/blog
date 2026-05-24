import type { Metadata } from 'next'
import './globals.css'
import NavbarWrapper from '@/components/layout/NavbarWrapper'
import Footer from '@/components/layout/Footer'
import SearchWrapper from '@/components/layout/SearchWrapper'
import CookieBanner from '@/components/ui/CookieBanner'
import ConditionalGA from '@/components/ui/ConditionalGA'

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
    url: SITE_URL,
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'IMMAGINARE · Note di Percorso' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IMMAGINARE · Note di Percorso',
    description: 'Riflessioni filosofiche, teologiche ed esistenziali di un sacerdote. Note di percorso scritte a sentimento, senza cadenza fissa.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="it">
      <body className="bg-paper text-ink min-h-screen flex flex-col">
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
