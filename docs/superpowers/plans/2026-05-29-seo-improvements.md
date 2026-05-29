# SEO Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Risolvere i problemi SEO critici che impediscono l'indicizzazione (SSR, H1, fonts) e aggiungere lo schema markup completo per E-E-A-T, in due PR deployabili separatamente.

**Architecture:** Pattern prop-passing uniforme: ogni Server Component (page.tsx) diventa async, fetcha da Firestore, e passa `initialData` come prop al Client Component corrispondente, che lo usa come stato iniziale senza `useEffect`. PR1 risolve i critici; PR2 aggiunge schema e infrastruttura.

**Tech Stack:** Next.js App Router, TypeScript, Firebase Firestore, schema.org JSON-LD, firebase.json hosting.

---

## FILE STRUCTURE

### PR1 — File modificati

| File | Cambiamento |
|---|---|
| `src/components/home/HeroSection.tsx` | `<div>` display → `<h1>` |
| `src/app/page.tsx` | Diventa `async`, fetcha articles + citazione |
| `src/app/HomePageClient.tsx` | Accetta `initialArticles` + `initialCitazione`, rimuove `useEffect` |
| `src/app/articoli/page.tsx` | Diventa `async`, fetcha articles |
| `src/app/articoli/ArticoliPageClient.tsx` | Accetta `initialArticles`, rimuove `useEffect` e skeleton |
| `src/app/biografia/page.tsx` | Diventa `async`, fetcha bio |
| `src/app/biografia/BiografiaPageClient.tsx` | Accetta `initialBio`, rimuove `useEffect`, aggiunge firma |
| `src/app/articoli/[slug]/page.tsx` | Passa `article` già fetchato a `ArticolePageClient` |
| `src/app/articoli/[slug]/ArticolePageClient.tsx` | Accetta `initialArticle`, skip fetch se presente |
| `src/app/globals.css` | Rimuove `@import` Google Fonts |
| `src/app/layout.tsx` | Aggiunge `<head>` con preconnect + font link; fix `og:url` |
| `src/app/articoli/[slug]/ArticolePageClient.tsx` | Cover image: aggiunge `width`/`height`/`loading` |

### PR2 — File modificati

| File | Cambiamento |
|---|---|
| `src/app/layout.tsx` | Aggiunge `WebSite` JSON-LD schema |
| `src/app/biografia/page.tsx` | Aggiunge `Person` JSON-LD schema |
| `src/app/articoli/[slug]/page.tsx` | Aggiorna `author`, aggiunge `publisher.logo`, aggiunge `BreadcrumbList` |
| `firebase.json` | Aggiunge security headers |
| `src/app/sitemap.ts` | Aggiunge `images` per articoli con cover |

---

# PR1 — CRITICAL FIXES

---

## Task 1: C1 — H1 Homepage

**Files:**
- Modify: `src/components/home/HeroSection.tsx` (riga 75)

- [ ] **Step 1: Sostituire `<div>` del display tipografico con `<h1>`**

In `src/components/home/HeroSection.tsx`, riga 75, cambiare:

```tsx
// PRIMA (riga 75)
<div style={{ fontFamily: 'var(--font-display)', fontWeight: 500, lineHeight: .86, letterSpacing: '-.04em' }}>

// DOPO
<h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 500, lineHeight: .86, letterSpacing: '-.04em', margin: 0 }}>
```

Riga 104, chiudere con `</h1>` invece di `</div>`:
```tsx
// PRIMA
        </div>

// DOPO
        </h1>
```

- [ ] **Step 2: Verificare che non ci siano stili h1 globali che interferiscono**

In `src/app/globals.css`, cercare regole `h1`. Se presenti stili per `h1` con `margin`/`font-size` che potrebbero alterare la hero, aggiungere uno stile scoped alla classe `.hero-section h1` che le resetta. Se non ci sono regole h1 problematiche, skip.

- [ ] **Step 3: Commit**

```bash
git add src/components/home/HeroSection.tsx
git commit -m "SEO(C1): homepage H1 — div display → h1 semantico"
```

---

## Task 2: C2a — SSR /articoli/

**Files:**
- Modify: `src/app/articoli/page.tsx`
- Modify: `src/app/articoli/ArticoliPageClient.tsx`

- [ ] **Step 1: Aggiornare `articoli/page.tsx` a Server Component async**

Sostituire l'intero contenuto di `src/app/articoli/page.tsx` con:

```tsx
import type { Metadata } from 'next'
import { getPublishedArticles } from '@/lib/firestore'
import ArticoliPageClient from './ArticoliPageClient'
import type { Article } from '@/types'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export const metadata: Metadata = {
  title: 'Articoli · IMMAGINARE',
  description: 'Archivio delle riflessioni di IMMAGINARE — filosofia, teologia ed esistenza.',
  alternates: { canonical: `${SITE_URL}/articoli/` },
  openGraph: {
    title: 'Articoli · IMMAGINARE',
    description: 'Archivio delle riflessioni di IMMAGINARE — filosofia, teologia ed esistenza.',
    url: `${SITE_URL}/articoli/`,
    type: 'website',
    locale: 'it_IT',
    siteName: 'IMMAGINARE',
  },
}

export default async function ArticoliPage() {
  const articles = await getPublishedArticles().catch((): Article[] => [])
  return <ArticoliPageClient initialArticles={articles} />
}
```

- [ ] **Step 2: Aggiornare `ArticoliPageClient.tsx` — rimuovere useEffect, accettare prop**

Sostituire l'intero contenuto di `src/app/articoli/ArticoliPageClient.tsx` con:

```tsx
'use client'
import { useState, useMemo } from 'react'
import ArticleCard from '@/components/articoli/ArticleCard'
import SearchBar from '@/components/articoli/SearchBar'
import type { Article } from '@/types'

interface ArticoliPageClientProps {
  initialArticles: Article[]
}

export default function ArticoliPageClient({ initialArticles }: ArticoliPageClientProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    if (!query.trim()) return initialArticles
    const q = query.toLowerCase()
    return initialArticles.filter(
      a =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q)
    )
  }, [initialArticles, query])

  return (
    <>
      {/* Header sezione — stile A1-audace */}
      <header
        style={{
          background: '#11296b',
          padding: 'clamp(48px, 8vw, 80px) clamp(22px, 5vw, 56px) clamp(40px, 6vw, 64px)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Cerchi decorativi */}
        <div aria-hidden="true" style={{
          position: 'absolute', right: -120, top: '50%', transform: 'translateY(-50%)',
          width: 500, height: 500, borderRadius: '50%', pointerEvents: 'none', zIndex: 0,
          background: `radial-gradient(circle,
            transparent 0 60px,
            rgba(255,219,87,.1) 60px 62px, transparent 62px 120px,
            rgba(255,219,87,.07) 120px 122px, transparent 122px 190px,
            rgba(255,219,87,.04) 190px 192px, transparent 192px)`,
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 10,
            letterSpacing: 6,
            textTransform: 'uppercase',
            fontWeight: 700,
            color: 'rgba(255,219,87,.7)',
            marginBottom: 16,
          }}>
            — Archivio
          </p>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: 'clamp(64px, 10vw, 140px)',
            lineHeight: .86,
            letterSpacing: '-.04em',
            color: '#ffdb57',
            margin: 0,
          }}>
            Articoli
          </h1>
        </div>
      </header>

      {/* Corpo pagina */}
      <div style={{
        maxWidth: 860,
        margin: '0 auto',
        padding: 'clamp(40px, 6vw, 64px) clamp(22px, 5vw, 56px)',
      }}>
        <SearchBar value={query} onChange={setQuery} />

        {filtered.length === 0 ? (
          <p style={{
            fontFamily: 'var(--font-display)',
            fontStyle: 'italic',
            fontSize: 20,
            color: 'rgba(17,41,107,.4)',
          }}>
            Nessun articolo trovato.
          </p>
        ) : (
          <div>
            {filtered.map((article, idx) => (
              <ArticleCard key={article.id} article={article} index={idx} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/articoli/page.tsx src/app/articoli/ArticoliPageClient.tsx
git commit -m "SEO(C2a): SSR /articoli/ — dati pre-renderizzati server-side"
```

---

## Task 3: C2b — SSR /biografia/

**Files:**
- Modify: `src/app/biografia/page.tsx`
- Modify: `src/app/biografia/BiografiaPageClient.tsx`

- [ ] **Step 1: Aggiornare `biografia/page.tsx` a Server Component async**

Sostituire l'intero contenuto di `src/app/biografia/page.tsx` con:

```tsx
import type { Metadata } from 'next'
import { getBiografia } from '@/lib/firestore'
import BiografiaPageClient from './BiografiaPageClient'
import type { Biografia } from '@/types'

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

export default async function BiografiaPage() {
  const bio = await getBiografia().catch((): Biografia | null => null)
  return <BiografiaPageClient initialBio={bio} />
}
```

- [ ] **Step 2: Aggiornare `BiografiaPageClient.tsx` — rimuovere useEffect, accettare prop, aggiungere firma**

Sostituire l'intero contenuto di `src/app/biografia/BiografiaPageClient.tsx` con:

```tsx
'use client'
import type { Biografia } from '@/types'

interface BiografiaPageClientProps {
  initialBio: Biografia | null
}

export default function BiografiaPageClient({ initialBio }: BiografiaPageClientProps) {
  return (
    <>
      {/* Header sezione — stile A1-audace */}
      <header
        style={{
          background: '#0a1a47',
          padding: 'clamp(48px, 8vw, 80px) clamp(22px, 5vw, 56px) clamp(40px, 6vw, 64px)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Accent bar sinistra */}
        <div aria-hidden="true" style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: 6, background: '#ffcb05',
        }} />

        {/* Cerchi decorativi */}
        <div aria-hidden="true" style={{
          position: 'absolute', right: -100, top: '50%', transform: 'translateY(-50%)',
          width: 460, height: 460, borderRadius: '50%', pointerEvents: 'none', zIndex: 0,
          background: `radial-gradient(circle,
            transparent 0 55px,
            rgba(255,219,87,.1) 55px 57px, transparent 57px 110px,
            rgba(255,219,87,.06) 110px 112px, transparent 112px 175px,
            rgba(255,219,87,.04) 175px 177px, transparent 175px)`,
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 10,
            letterSpacing: 6,
            textTransform: 'uppercase',
            fontWeight: 700,
            color: 'rgba(255,219,87,.7)',
            marginBottom: 16,
          }}>
            — Il sacerdote
          </p>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: 'clamp(64px, 10vw, 140px)',
            lineHeight: .86,
            letterSpacing: '-.04em',
            color: '#ffdb57',
            margin: 0,
          }}>
            Biografia
          </h1>
        </div>
      </header>

      {/* Corpo — contenuto su carta */}
      <div style={{
        maxWidth: 740,
        margin: '0 auto',
        padding: 'clamp(48px, 7vw, 80px) clamp(22px, 5vw, 56px)',
      }}>
        {initialBio?.content ? (
          <div
            className="article-body"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 19,
              lineHeight: 1.75,
              color: '#0a0f24',
            }}
            dangerouslySetInnerHTML={{ __html: initialBio.content }}
          />
        ) : (
          <PlaceholderBio />
        )}

        {/* Firma — hardcoded, non editabile */}
        <div style={{
          marginTop: 48,
          paddingTop: 24,
          borderTop: '1px solid rgba(17,41,107,.1)',
          display: 'flex',
          justifyContent: 'flex-end',
        }}>
          <p style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 10,
            letterSpacing: 4,
            textTransform: 'uppercase',
            fontWeight: 700,
            color: 'rgba(17,41,107,.4)',
          }}>
            Lanfranco Iachetti
          </p>
        </div>
      </div>
    </>
  )
}

function PlaceholderBio() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <p style={{
        fontFamily: 'var(--font-display)',
        fontStyle: 'italic',
        fontWeight: 300,
        fontSize: 22,
        lineHeight: 1.6,
        color: 'rgba(10,15,36,.75)',
      }}>
        Sacerdote e insegnante di religione, scrivo queste riflessioni come
        un tentativo di pensare ad alta voce la fede — in dialogo con la
        filosofia, la teologia e l&apos;esperienza quotidiana.
      </p>

      <blockquote style={{
        borderLeft: '4px solid #ffcb05',
        paddingLeft: 24,
        margin: 0,
        fontFamily: 'var(--font-display)',
        fontStyle: 'italic',
        fontWeight: 400,
        fontSize: 22,
        lineHeight: 1.45,
        color: '#11296b',
      }}>
        &ldquo;Il confine tra il sacro e il quotidiano è sottile — e spesso
        è proprio lì che accade qualcosa di vero.&rdquo;
      </blockquote>

      <p style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 10,
        letterSpacing: 4,
        textTransform: 'uppercase',
        color: 'rgba(17,41,107,.35)',
      }}>
        [Placeholder — da completare tramite il pannello admin]
      </p>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/biografia/page.tsx src/app/biografia/BiografiaPageClient.tsx
git commit -m "SEO(C2b): SSR /biografia/ — pre-rendering + firma Lanfranco Iachetti"
```

---

## Task 4: C2c — SSR Pagina Articolo

**Files:**
- Modify: `src/app/articoli/[slug]/page.tsx`
- Modify: `src/app/articoli/[slug]/ArticolePageClient.tsx`

- [ ] **Step 1: Passare `article` come prop da `ArticolePage` a `ArticolePageClient`**

In `src/app/articoli/[slug]/page.tsx`, modificare il componente `ArticolePage` per passare l'articolo come prop (l'articolo è già fetchato per il JSON-LD schema — non serve una seconda chiamata):

```tsx
// Riga 57-101 — sostituire ArticolePage con:
export default async function ArticolePage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  let article: Article | null = null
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
          name: 'Lanfranco Iachetti',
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
      <ArticolePageClient initialArticle={article} />
    </>
  )
}
```

Aggiungere il tipo `Article` all'import in cima al file:
```tsx
import { getPublishedArticles, getArticleBySlug } from '@/lib/firestore'
import { stripHtml } from '@/lib/utils'
import type { Article } from '@/types'
import ArticolePageClient from './ArticolePageClient'
```

- [ ] **Step 2: Aggiornare `ArticolePageClient.tsx` — accettare `initialArticle`, skip fetch se presente**

Sostituire l'intero contenuto di `src/app/articoli/[slug]/ArticolePageClient.tsx` con:

```tsx
'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import ArticleBody from '@/components/article/ArticleBody'
import ShareButton from '@/components/article/ShareButton'
import CommentsSection from '@/components/article/CommentsSection'
import { getArticleBySlug } from '@/lib/firestore'
import { getReadingTime } from '@/lib/utils'
import type { Article } from '@/types'
import { useIsMobile } from '@/hooks/useIsMobile'
import MobileArticleHeader from '@/components/articoli/MobileArticleHeader'

interface ArticolePageClientProps {
  initialArticle: Article | null
}

export default function ArticolePageClient({ initialArticle }: ArticolePageClientProps) {
  const params = useParams<{ slug: string }>()
  const [article, setArticle] = useState<Article | null>(initialArticle)
  const [loading, setLoading] = useState(!initialArticle)
  const isMobile = useIsMobile()

  useEffect(() => {
    // Se abbiamo già l'articolo dal server, non fetchare
    if (initialArticle) return
    if (!params.slug) return
    getArticleBySlug(params.slug)
      .then(setArticle)
      .finally(() => setLoading(false))
  }, [params.slug, initialArticle])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-sans text-[11px] uppercase tracking-[4px] text-[rgba(17,41,107,0.35)] animate-pulse">
          Caricamento…
        </p>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <p className="font-serif text-[rgba(17,41,107,0.4)] italic">Articolo non trovato.</p>
      </div>
    )
  }

  const readingTime = getReadingTime(article.wordCount)
  const pageUrl = typeof window !== 'undefined' ? window.location.href : ''

  return (
    <>
      {isMobile && (
        <MobileArticleHeader title={article.title} readingTime={readingTime} />
      )}
      <div className="max-w-2xl mx-auto px-6 py-20">
        {/* Meta */}
        <div className="flex items-center gap-4 mb-8">
          <p className="font-sans text-[10px] uppercase tracking-[4px] text-[rgba(17,41,107,0.45)]">
            {article.publishedAt.toLocaleDateString('it-IT', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </p>
          <span className="text-[rgba(17,41,107,0.25)]">·</span>
          <p className="font-sans text-[10px] uppercase tracking-[4px] text-[rgba(17,41,107,0.45)]">
            {readingTime} min di lettura
          </p>
        </div>

        {/* Title */}
        <h1 className="font-serif text-[#11296b] leading-tight mb-8"
          style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)' }}>
          {article.title}
        </h1>

        {/* Cover image */}
        {article.coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImageUrl}
            alt={article.title}
            width={1200}
            height={630}
            loading="lazy"
            className="w-full aspect-video object-cover mb-12"
          />
        )}

        {/* Body */}
        <ArticleBody html={article.content} />

        {/* Share */}
        <div className="mt-16 pt-8 border-t border-[rgba(17,41,107,0.12)]">
          <ShareButton title={article.title} url={pageUrl} />
        </div>

        {/* Comments */}
        <CommentsSection articleId={article.id} />
      </div>
    </>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/articoli/[slug]/page.tsx src/app/articoli/[slug]/ArticolePageClient.tsx
git commit -m "SEO(C2c): SSR articolo — initialArticle prop, skip fetch se pre-renderizzato"
```

---

## Task 5: C2d — SSR Homepage

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/HomePageClient.tsx`

- [ ] **Step 1: Aggiornare `app/page.tsx` a Server Component async**

Sostituire l'intero contenuto di `src/app/page.tsx` con:

```tsx
import type { Metadata } from 'next'
import { getPublishedArticles, getCitazione } from '@/lib/firestore'
import HomePageClient from './HomePageClient'
import type { Article, Citazione } from '@/types'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export const metadata: Metadata = {
  alternates: { canonical: `${SITE_URL}/` },
}

export default async function HomePage() {
  const [articles, citazione] = await Promise.all([
    getPublishedArticles().catch((): Article[] => []),
    getCitazione().catch((): Citazione | null => null),
  ])
  return <HomePageClient initialArticles={articles} initialCitazione={citazione} />
}
```

- [ ] **Step 2: Aggiornare `HomePageClient.tsx` — accettare props, rimuovere useEffect**

Sostituire l'intero contenuto di `src/app/HomePageClient.tsx` con:

```tsx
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
```

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx src/app/HomePageClient.tsx
git commit -m "SEO(C2d): SSR homepage — initialArticles + initialCitazione props"
```

---

## Task 6: C3 — Google Fonts non-bloccante + og:url fix

**Files:**
- Modify: `src/app/globals.css` (riga 1)
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Rimuovere `@import` Google Fonts da `globals.css`**

In `src/app/globals.css`, eliminare la riga 1:

```css
/* RIMUOVERE questa riga: */
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600&family=Inter:wght@400;500;600;700;800&display=swap');
```

Il file deve iniziare con `@import "tailwindcss";` alla nuova riga 1.

- [ ] **Step 2: Aggiungere `<head>` con preconnect + font link in `layout.tsx`**

In `src/app/layout.tsx`, modificare il return del `RootLayout` aggiungendo il blocco `<head>` e correggendo `og:url`:

```tsx
// 1. Fix og:url — riga 21: cambiare
url: SITE_URL,
// in:
url: `${SITE_URL}/`,

// 2. Nel return, aggiungere <head> prima di <body>:
return (
  <html lang="it">
    <head>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600&family=Inter:wght@400;500;600;700;800&display=swap"
        rel="stylesheet"
      />
    </head>
    <body className="bg-paper text-ink min-h-screen flex flex-col">
      <CookieBanner />
      <ConditionalGA measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ''} />
      <NavbarWrapper />
      <SearchWrapper />
      <main className="flex-1 pt-[62px]">{children}</main>
      <Footer />
    </body>
  </html>
)
```

- [ ] **Step 3: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx
git commit -m "SEO(C3+W1): Google Fonts preconnect, og:url trailing slash"
```

---

## Task 7: Push PR1

- [ ] **Step 1: Type-check**

```bash
npx tsc --noEmit
```

Atteso: nessun errore. Se ci sono errori, correggerli prima di procedere.

- [ ] **Step 2: Push PR1**

```bash
git push origin master
```

---

# PR2 — SCHEMA MARKUP & INFRASTRUTTURA

---

## Task 8: Person schema — /biografia/

**Files:**
- Modify: `src/app/biografia/page.tsx`

- [ ] **Step 1: Aggiungere Person JSON-LD schema al Server Component `/biografia/`**

In `src/app/biografia/page.tsx`, aggiungere il Person schema e l'import di Biografia. Il file completo:

```tsx
import type { Metadata } from 'next'
import { getBiografia } from '@/lib/firestore'
import BiografiaPageClient from './BiografiaPageClient'
import type { Biografia } from '@/types'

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
  '@id': 'https://immaginare.org/biografia/',
  name: 'Lanfranco Iachetti',
  jobTitle: 'Sacerdote, insegnante di religione',
  knowsAbout: ['Teologia', 'Filosofia', 'Spiritualità cristiana', 'Etica', 'Riflessione esistenziale'],
  worksFor: {
    '@type': 'Organization',
    name: 'Diocesi di San Benedetto del Tronto – Ripatransone – Montalto',
  },
  url: 'https://immaginare.org/biografia/',
}

export default async function BiografiaPage() {
  const bio = await getBiografia().catch((): Biografia | null => null)
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <BiografiaPageClient initialBio={bio} />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/biografia/page.tsx
git commit -m "SEO(W7): Person schema — Lanfranco Iachetti con @id anchor"
```

---

## Task 9: WebSite schema — layout.tsx

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Aggiungere WebSite JSON-LD schema al RootLayout**

In `src/app/layout.tsx`, aggiungere il WebSite schema come script JSON-LD dentro `<body>`, prima di `<CookieBanner />`. Aggiungere in cima al file il `SITE_URL` se non presente (è già presente alla riga 9).

Modificare il `RootLayout` per aggiungere il WebSite schema:

```tsx
const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'IMMAGINARE',
  url: 'https://immaginare.org',
  publisher: {
    '@type': 'Person',
    '@id': 'https://immaginare.org/biografia/',
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://immaginare.org/articoli/?q={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <head>
        {/* ... preconnect + font links (già aggiunti in Task 6) ... */}
      </head>
      <body className="bg-paper text-ink min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <CookieBanner />
        <ConditionalGA measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ''} />
        <NavbarWrapper />
        <SearchWrapper />
        <main className="flex-1 pt-[62px]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/layout.tsx
git commit -m "SEO(W6): WebSite schema con SearchAction e publisher → Person @id"
```

---

## Task 10: BlogPosting — author, publisher.logo, BreadcrumbList

**Files:**
- Modify: `src/app/articoli/[slug]/page.tsx`

- [ ] **Step 1: Aggiornare lo schema `BlogPosting` e aggiungere `BreadcrumbList`**

In `src/app/articoli/[slug]/page.tsx`, sostituire il blocco `schema` e il return di `ArticolePage` con:

```tsx
export default async function ArticolePage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  let article: Article | null = null
  try {
    article = await getArticleBySlug(slug)
  } catch {}

  const blogPostingSchema = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: stripHtml(article.excerpt),
        datePublished: article.publishedAt.toISOString(),
        dateModified: article.updatedAt.toISOString(),
        url: `${SITE_URL}/articoli/${slug}/`,
        mainEntityOfPage: `${SITE_URL}/articoli/${slug}/`,
        inLanguage: 'it-IT',
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/biografia/`,
          name: 'Lanfranco Iachetti',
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
        ...(article.coverImageUrl && {
          image: {
            '@type': 'ImageObject',
            url: article.coverImageUrl,
          },
        }),
      }
    : null

  const breadcrumbSchema = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Articoli', item: `${SITE_URL}/articoli/` },
          { '@type': 'ListItem', position: 3, name: article.title, item: `${SITE_URL}/articoli/${slug}/` },
        ],
      }
    : null

  return (
    <>
      {blogPostingSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }}
        />
      )}
      {breadcrumbSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
      )}
      <ArticolePageClient initialArticle={article} />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/articoli/[slug]/page.tsx
git commit -m "SEO(W3+W4+I3): BlogPosting author @id, publisher.logo, BreadcrumbList"
```

---

## Task 11: Security headers — firebase.json

**Files:**
- Modify: `firebase.json`

- [ ] **Step 1: Aggiungere security headers al blocco `hosting.headers`**

Sostituire il contenuto di `firebase.json` con:

```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "hosting": {
    "public": "out",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "/articoli/*/",
        "destination": "/articoli/articolo/index.html"
      },
      {
        "source": "/admin/articoli/*/",
        "destination": "/admin/articoli/placeholder/index.html"
      },
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(svg|jpg|jpeg|gif|png|webp)",
        "headers": [
          { "key": "Cache-Control", "value": "max-age=86400" }
        ]
      },
      {
        "source": "**",
        "headers": [
          { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" },
          { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
          { "key": "X-Content-Type-Options", "value": "nosniff" },
          { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
        ]
      }
    ]
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add firebase.json
git commit -m "SEO(I1): security headers Firebase Hosting (HSTS, X-Frame, nosniff)"
```

---

## Task 12: Sitemap con immagini + push PR2

**Files:**
- Modify: `src/app/sitemap.ts`

- [ ] **Step 1: Aggiungere `images` per articoli con cover**

Sostituire il contenuto di `src/app/sitemap.ts` con:

```ts
import type { MetadataRoute } from 'next'
import { getPublishedArticles } from '@/lib/firestore'

export const dynamic = 'force-static'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://immaginare.org'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let articles: Awaited<ReturnType<typeof getPublishedArticles>> = []
  try {
    articles = await getPublishedArticles()
  } catch (err) {
    console.warn('[sitemap] Firestore non raggiungibile a build time — sitemap senza articoli:', err)
  }

  const articleUrls: MetadataRoute.Sitemap = articles.map(article => ({
    url: `${SITE_URL}/articoli/${article.id}/`,
    lastModified: article.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.8,
    ...(article.coverImageUrl && { images: [article.coverImageUrl] }),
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
```

- [ ] **Step 2: Commit**

```bash
git add src/app/sitemap.ts
git commit -m "SEO(I2+W5): sitemap con image entries + warning su fallback vuoto"
```

- [ ] **Step 3: Type-check**

```bash
npx tsc --noEmit
```

Atteso: nessun errore.

- [ ] **Step 4: Push PR2**

```bash
git push origin master
```

---

## Verifica post-deploy (entrambi i PR)

- [ ] Aprire https://search.google.com/test/rich-results e testare una URL articolo → deve mostrare `BlogPosting` con autore e breadcrumb
- [ ] Aprire https://search.google.com/test/rich-results e testare https://immaginare.org/biografia/ → deve mostrare `Person`
- [ ] Aprire https://pagespeed.web.dev/ e testare homepage → LCP deve migliorare rispetto a prima
- [ ] Aprire DevTools → Sources sull'homepage → verificare che il HTML iniziale contenga il titolo dell'articolo in evidenza (non solo "Caricamento…")
