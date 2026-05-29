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
    const ogImage = article.coverImageUrl
      ? [{ url: article.coverImageUrl, width: 1200, height: 630, alt: article.title }]
      : [{ url: `${SITE_URL}/og-default.png`, width: 1200, height: 630, alt: 'IMMAGINARE' }]
    return {
      title: `${article.title} · IMMAGINARE`,
      description,
      alternates: { canonical: url },
      authors: [{ name: 'Il sacerdote', url: `${SITE_URL}/biografia/` }],
      openGraph: {
        title: article.title,
        description,
        type: 'article',
        url,
        publishedTime: article.publishedAt.toISOString(),
        modifiedTime: article.updatedAt.toISOString(),
        locale: 'it_IT',
        siteName: 'IMMAGINARE',
        images: ogImage,
      },
      twitter: {
        card: 'summary_large_image',
        title: article.title,
        description,
        images: article.coverImageUrl ? [article.coverImageUrl] : [`${SITE_URL}/og-default.png`],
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
        '@id': `${SITE_URL}/articoli/${slug}/#articolo`,
        headline: article.title,
        name: article.title,
        description: stripHtml(article.excerpt),
        articleBody: stripHtml(article.content).slice(0, 500),
        wordCount: article.wordCount,
        inLanguage: 'it-IT',
        datePublished: article.publishedAt.toISOString(),
        dateModified: article.updatedAt.toISOString(),
        url: `${SITE_URL}/articoli/${slug}/`,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/articoli/${slug}/`,
        },
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/biografia/`,
          name: 'Lanfranco Iachetti',
          url: `${SITE_URL}/biografia/`,
        },
        publisher: {
          '@type': 'Organization',
          name: 'IMMAGINARE',
          url: SITE_URL,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/og-default.png`,
            width: 1200,
            height: 630,
          },
        },
        isPartOf: {
          '@type': 'Blog',
          '@id': `${SITE_URL}/#blog`,
          name: 'IMMAGINARE',
          url: SITE_URL,
        },
        image: article.coverImageUrl
          ? {
              '@type': 'ImageObject',
              url: article.coverImageUrl,
              width: 1200,
              height: 630,
            }
          : {
              '@type': 'ImageObject',
              url: `${SITE_URL}/og-default.png`,
              width: 1200,
              height: 630,
            },
      }
    : null

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Articoli', item: `${SITE_URL}/articoli/` },
      ...(article
        ? [{ '@type': 'ListItem', position: 3, name: article.title, item: `${SITE_URL}/articoli/${slug}/` }]
        : []),
    ],
  }

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <ArticolePageClient initialArticle={article} />
    </>
  )
}
