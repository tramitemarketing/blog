import type { MetadataRoute } from 'next'
import { getPublishedArticles } from '@/lib/firestore'

export const dynamic = 'force-static'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let articles: Awaited<ReturnType<typeof getPublishedArticles>> = []
  try {
    articles = await getPublishedArticles()
  } catch {
    // se Firestore non è raggiungibile a build time, il sitemap include solo le pagine statiche
  }

  const articleUrls: MetadataRoute.Sitemap = articles.map(article => ({
    url: `${SITE_URL}/articoli/${article.id}/`,
    lastModified: article.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.8,
    images: article.coverImageUrl ? [article.coverImageUrl] : undefined,
  }))

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/articoli/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/biografia/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...articleUrls,
  ]
}
