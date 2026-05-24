import type { Metadata } from 'next'
import HomePageClient from './HomePageClient'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export const metadata: Metadata = {
  alternates: { canonical: `${SITE_URL}/` },
}

export default function HomePage() {
  return <HomePageClient />
}
