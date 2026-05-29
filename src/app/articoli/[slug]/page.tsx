import type { Metadata } from 'next'
import { getPublishedArticles, getArticleBySlug } from '@/lib/firestore'
import { stripHtml } from '@/lib/utils'
import ArticolePageClient from './ArticolePageClient'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export async function generateStaticParams() {
  try {
    const articles = await getPublishedArticles()
    const slugs = articles.map(a => ({ slug: a.id }))
    if (!slugs.find(s => s.slug === 'articolo')) {
      slugs.push({ slug: 'articolo' })
    }
    return slugs
  } catch {
    return [{ slug: 'articolo' }]
  }
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  try {
    const { slug } = await params
    const article = await getArticleBySlug(slug)
    if (!article) return {}
    const url = `${SITE_URL}/articoli/${slug}/`
    const description = stripHtml(article.excerpt)
    return {
      title: `${article.title} · IMMAGINARE`,
      description,
      alternates: { canonical: url },
      openGraph: {
        title: article.title,
        description,
        type: 'article',
        url,
        publishedTime: article.publishedAt.toISOString(),
        modifiedTime: article.updatedAt.toISOString(),
        locale: 'it_IT',
        siteName: 'IMMAGINARE',
        ...(article.coverImageUrl && { images: [{ url: article.coverImageUrl }] }),
      },
      twitter: {
        card: 'summary_large_image',
        title: article.title,
        description,
        ...(article.coverImageUrl && { images: [article.coverImageUrl] }),
      },
    }
  } catch {
    return {}
  }
}

export default async function ArticolePage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  let article = null
  try {
    article = await getArticleBySlug(slug)
  } catch {}

  const schema = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: stripHtml(article.excerpt),
        datePublished: article.publishedAt.toISOString(),
        dateModified: article.updatedAt.toISOString(),
        url: `${SITE_URL}/articoli/${slug}/`,
        mainEntityOfPage: `${SITE_URL}/articoli/${slug}/`,
        author: {
          '@type': 'Person',
          name: 'Il sacerdote',
          url: `${SITE_URL}/biografia/`,
        },
        publisher: {
          '@type': 'Organization',
          name: 'IMMAGINARE',
          url: SITE_URL,
        },
        ...(article.coverImageUrl && { image: article.coverImageUrl }),
      }
    : null

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      <ArticolePageClient />
    </>
  )
}
