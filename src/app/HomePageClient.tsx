'use client'
import HeroSection from '@/components/home/HeroSection'
import LatestArticles from '@/components/home/LatestArticles'
import BioTeaser from '@/components/home/BioTeaser'
import BrevoWidget from '@/components/home/BrevoWidget'
import type { Article, Citazione } from '@/types'
import ArticleCarousel from '@/components/home/ArticleCarousel'
import { useIsMobile } from '@/hooks/useIsMobile'

interface HomePageClientProps {
  initialArticles: Article[]
  initialCitazione: Citazione | null
}

export default function HomePageClient({ initialArticles, initialCitazione }: HomePageClientProps) {
  const isMobile = useIsMobile()

  return (
    <>
      <HeroSection featuredArticle={initialArticles[0] ?? null} citazione={initialCitazione} />

      {isMobile ? (
        <ArticleCarousel articles={initialArticles} loading={false} />
      ) : (
        <LatestArticles articles={initialArticles.slice(0, 5)} loading={false} />
      )}

      <BioTeaser />
      <BrevoWidget />
    </>
  )
}
