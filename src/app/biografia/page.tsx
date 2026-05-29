import type { Metadata } from 'next'
import { getBiografia } from '@/lib/firestore'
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

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${SITE_URL}/biografia/`,
  name: 'Lanfranco Iachetti',
  jobTitle: 'Sacerdote, insegnante di religione',
  knowsAbout: ['Teologia', 'Filosofia', 'Spiritualità cristiana', 'Etica', 'Riflessione esistenziale'],
  worksFor: {
    '@type': 'Organization',
    name: 'Diocesi di San Benedetto del Tronto – Ripatransone – Montalto',
  },
  url: `${SITE_URL}/biografia/`,
}

export default async function BiografiaPage() {
  let initialBio = null
  try {
    initialBio = await getBiografia()
  } catch {}
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <BiografiaPageClient initialBio={initialBio} />
    </>
  )
}
