import type { Metadata } from 'next'
import ArticoliPageClient from './ArticoliPageClient'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export const metadata: Metadata = {
  title: 'Articoli · IMMAGINARE',
  description: 'Archivio delle riflessioni di IMMAGINARE — filosofia, teologia ed esistenza.',
  alternates: { canonical: `${SITE_URL}/articoli/` },
  openGraph: {
    title: 'Articoli · IMMAGINARE',
    description: 'Archivio delle riflessioni di IMMAGINARE — filosofia, teologia ed esistenza.',
    url: `${SITE_URL}/articoli/`,
    type: 'website',
    locale: 'it_IT',
    siteName: 'IMMAGINARE',
  },
}

export default function ArticoliPage() {
  return <ArticoliPageClient />
}
