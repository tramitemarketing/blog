import type { Metadata } from 'next'
import { getPublishedArticles, getArticleBySlug } from '@/lib/firestore'
import ArticolePageClient from './ArticolePageClient'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://SOSTITUISCI_CON_IL_TUO_DOMINIO'

// Pre-generate a static page + RSC payload for every published article.
// Firebase Hosting rewrite (/articoli/*/) handles new articles published
// after the last build by serving the 'articolo' fallback shell.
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
    return {
      title: `${article.title} · IMMAGINARE`,
      description: article.excerpt,
      alternates: { canonical: url },
      openGraph: {
        title: article.title,
        description: article.excerpt,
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
        description: article.excerpt,
        ...(article.coverImageUrl && { images: [article.coverImageUrl] }),
      },
    }
  } catch {
    return {}
  }
}

export default function ArticolePage() {
  return <ArticolePageClient />
}
