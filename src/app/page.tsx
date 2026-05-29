import type { Metadata } from 'next'
import { getPublishedArticles, getCitazione } from '@/lib/firestore'
import type { Article, Citazione } from '@/types'
import HomePageClient from './HomePageClient'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export const metadata: Metadata = {
  alternates: { canonical: `${SITE_URL}/` },
}

export default async function HomePage() {
  let initialArticles: Article[] = []
  let initialCitazione: Citazione | null = null
  try {
    ;[initialArticles, initialCitazione] = await Promise.all([
      getPublishedArticles(),
      getCitazione(),
    ])
  } catch {}
  return <HomePageClient initialArticles={initialArticles} initialCitazione={initialCitazione} />
}
