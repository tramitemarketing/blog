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
  '@id': `${SITE_URL}/biografia/#autore`,
  name: 'Il sacerdote',
  description: 'Sacerdote cattolico dal 1988, parroco e insegnante di religione al Liceo Rosetti. Autore di riflessioni filosofiche, teologiche ed esistenziali.',
  url: `${SITE_URL}/biografia/`,
  jobTitle: 'Sacerdote e insegnante di religione',
  knowsAbout: [
    'Teologia cattolica',
    'Filosofia esistenziale',
    'Spiritualità cristiana',
    'Liturgia cattolica',
    'Etica religiosa',
  ],
  worksFor: [
    {
      '@type': 'EducationalOrganization',
      name: 'Liceo Rosetti',
    },
  ],
  publishingPrinciples: `${SITE_URL}/biografia/`,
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
