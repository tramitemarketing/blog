import type { Metadata } from 'next'
import BiografiaPageClient from './BiografiaPageClient'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export const metadata: Metadata = {
  title: 'Biografia · IMMAGINARE',
  description: 'Sacerdote dal 1988, parroco tra i calanchi delle colline, insegnante di religione al Liceo Rosetti. Chi scrive queste riflessioni.',
  alternates: { canonical: `${SITE_URL}/biografia/` },
  openGraph: {
    title: 'Biografia · IMMAGINARE',
    description: 'Sacerdote dal 1988, parroco tra i calanchi delle colline, insegnante di religione al Liceo Rosetti.',
    url: `${SITE_URL}/biografia/`,
    type: 'profile',
    locale: 'it_IT',
    siteName: 'IMMAGINARE',
  },
}

export default function BiografiaPage() {
  return <BiografiaPageClient />
}
