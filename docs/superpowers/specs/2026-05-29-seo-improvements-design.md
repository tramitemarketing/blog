# SEO Improvements — Design Spec
**Data:** 2026-05-29 | **Progetto:** IMMAGINARE (immaginare.org)

---

## Obiettivo

Risolvere i problemi SEO critici identificati nell'audit del 2026-05-29 che impediscono l'indicizzazione corretta del sito, e aggiungere il layer di schema markup necessario per segnalare autorevolezza a Google.

Il lavoro è diviso in **due PR indipendenti e deployabili separatamente**:

- **PR1 — Critical:** fix che impattano l'indicizzazione oggi
- **PR2 — Enhancements:** schema markup completo + infrastruttura

---

## Contesto architetturale

**Stack:** Next.js + Firebase/Cloudflare, TypeScript, Tailwind v4.

**Due deployment target:**
- **Firebase Hosting** (`NEXT_OUTPUT=export`): static export a build time. I Server Components girano a build time, producendo HTML statico con dati baked-in.
- **Cloudflare Workers** (OpenNext, default): SSR reale a request time.

Il pattern di fix per C2 (SSR) funziona per entrambi i target senza modificare `next.config.ts`.

**Autore:** Don Lanfranco Iachetti, Parroco di San Savino di Ripatransone, Diocesi di San Benedetto del Tronto – Ripatransone – Montalto.

---

## PR1 — Critical Fixes

### 1. C2 — SSR: prop-passing pattern (impatto: critico)

**Problema:** tutte le pagine pubbliche caricano i contenuti via `useEffect` dopo la hydration. Googlebot riceve HTML quasi vuoto.

**Pattern applicato uniformemente su tutte le pagine:**

```
Server Component (page.tsx) — async
  → fetcha i dati da Firestore a build/request time
  → passa initialData come prop al Client Component

Client Component (*PageClient.tsx)
  → accetta initialData come prop opzionale
  → lo usa come valore iniziale di useState()
  → rimuove useEffect per il fetch iniziale
  → mantiene solo la logica interattiva (search, stato locale)
```

**File modificati:**

| File | Cambiamento |
|---|---|
| `src/app/page.tsx` | Diventa `async`, fetcha `articles` + `citazione`, passa a `HomePageClient` |
| `src/app/HomePageClient.tsx` | Accetta `initialArticles: Article[]` e `initialCitazione: Citazione \| null` |
| `src/app/articoli/page.tsx` | Diventa `async`, fetcha `articles`, passa a `ArticoliPageClient` |
| `src/app/articoli/ArticoliPageClient.tsx` | Accetta `initialArticles: Article[]`, rimuove `useEffect` fetch |
| `src/app/biografia/page.tsx` | Diventa `async`, fetcha `bio`, passa a `BiografiaPageClient` |
| `src/app/biografia/BiografiaPageClient.tsx` | Accetta `initialBio: Biografia \| null`, rimuove `useEffect` fetch |
| `src/app/articoli/[slug]/page.tsx` | Passa `article` (già fetchato per JSON-LD) a `ArticolePageClient` |
| `src/app/articoli/[slug]/ArticolePageClient.tsx` | Accetta `initialArticle: Article \| null`, rimuove `useEffect` fetch |

**Invariante:** la search in `/articoli/` resta client-side — filtra `initialArticles` già in memoria, nessuna chiamata extra a Firestore.

**Invariante:** `ArticolePageClient` mantiene la gestione dello stato di "articolo non trovato" e "loading" per il caso del fallback shell Firebase (slug `articolo`).

### 2. C1 — H1 Homepage (impatto: alto)

**File:** `src/components/home/HeroSection.tsx`

Il wrapper del testo display "Immaginare / note di / PERCORSO" passa da `<div>` a `<h1>`. Stili invariati, solo il tag cambia. Nessuna variazione visiva.

```tsx
// Prima
<div style={{ /* stili display */ }}>
  <span className="hero-l1">Immaginare</span>
  ...
</div>

// Dopo
<h1 style={{ /* stili display */ }}>
  <span className="hero-l1">Immaginare</span>
  ...
</h1>
```

### 3. C3 — Google Fonts non bloccante (impatto: alto — LCP)

**File:** `src/app/globals.css` + `src/app/layout.tsx`

Rimuovere `@import` da `globals.css` riga 1. Spostare il caricamento font in `layout.tsx` con `preconnect`:

```tsx
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
<link href="[URL font identico]" rel="stylesheet" />
```

Font invariati. Solo il metodo di caricamento cambia (da bloccante a parallelo).

### 4. og:url trailing slash (impatto: basso)

**File:** `src/app/layout.tsx`

```tsx
// Prima
url: SITE_URL  // "https://immaginare.org"
// Dopo
url: `${SITE_URL}/`  // "https://immaginare.org/"
```

Allinea `og:url` con il canonical che già ha trailing slash.

### 5. Cover image CLS (impatto: medio — CLS)

**File:** `src/app/articoli/[slug]/ArticolePageClient.tsx`

Aggiungere `width={1200}` `height={630}` `loading="lazy"` all'`<img>` della copertina. Il browser riserva lo spazio prima del caricamento, eliminando il layout shift.

### 6. Nome autore in /biografia/ (firma hardcoded)

**File:** `src/app/biografia/BiografiaPageClient.tsx`

In fondo alla sezione (dopo il contenuto o il placeholder), aggiungere firma fissa non editabile dall'admin:

```
Lanfranco Iachetti
```

Stile: `font-sans`, uppercase, tracking largo, `rgba(17,41,107,.35)` — coerente con il design esistente. Non fa parte del contenuto Firestore.

---

## PR2 — Schema Markup & Infrastruttura

### 1. Schema Graph — Architettura

Le tre entità formano un grafo coerente tramite `@id`:

```
WebSite  ──publisher──▶  Person (@id: /biografia/)
                              ▲
BlogPosting ──author──────────┘
```

Ogni schema referenzia gli altri — Google può costruire il knowledge graph dell'autore e associarlo ai contenuti.

### 2. Person schema — /biografia/

**File:** `src/app/biografia/page.tsx`

```json
{
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://immaginare.org/biografia/",
  "name": "Lanfranco Iachetti",
  "jobTitle": "Sacerdote, insegnante di religione",
  "knowsAbout": ["Teologia", "Filosofia", "Spiritualità cristiana", "Etica", "Riflessione esistenziale"],
  "worksFor": {
    "@type": "Organization",
    "name": "Diocesi di San Benedetto del Tronto – Ripatransone – Montalto"
  },
  "url": "https://immaginare.org/biografia/"
}
```

Aggiunto come `<script type="application/ld+json">` nel Server Component, prima di `BiografiaPageClient`.

### 3. WebSite schema — layout

**File:** `src/app/layout.tsx`

```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "IMMAGINARE",
  "url": "https://immaginare.org",
  "publisher": {
    "@type": "Person",
    "@id": "https://immaginare.org/biografia/"
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://immaginare.org/articoli/?q={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
}
```

Aggiunto come `<script type="application/ld+json">` nel `RootLayout`, dentro `<body>` dopo `<ConditionalGA>`.

### 4. BlogPosting schema — aggiornamenti

**File:** `src/app/articoli/[slug]/page.tsx`

Modifiche al schema `BlogPosting` esistente:

```json
{
  "author": {
    "@type": "Person",
    "@id": "https://immaginare.org/biografia/"
  },
  "publisher": {
    "@type": "Organization",
    "name": "IMMAGINARE",
    "url": "https://immaginare.org",
    "logo": {
      "@type": "ImageObject",
      "url": "https://immaginare.org/og-default.png",
      "width": 1200,
      "height": 630
    }
  }
}
```

Aggiunta del `BreadcrumbList` come secondo script JSON-LD nella stessa pagina:

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://immaginare.org/" },
    { "@type": "ListItem", "position": 2, "name": "Articoli", "item": "https://immaginare.org/articoli/" },
    { "@type": "ListItem", "position": 3, "name": "[titolo articolo]", "item": "[url articolo]" }
  ]
}
```

### 5. Security Headers — firebase.json

Aggiungere blocco `headers` applicato a tutti i path (`"source": "**"`):

| Header | Valore |
|---|---|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |

Cloudflare gestisce già questi a livello infrastrutturale — gli header in `firebase.json` si applicano solo al deploy Firebase.

### 6. Sitemap con immagini

**File:** `src/app/sitemap.ts`

Per ogni articolo con `coverImageUrl`, aggiungere il campo `images` supportato da `MetadataRoute.Sitemap`:

```ts
{
  url: `${SITE_URL}/articoli/${article.id}/`,
  lastModified: article.updatedAt,
  changeFrequency: 'monthly',
  priority: 0.8,
  images: article.coverImageUrl ? [article.coverImageUrl] : undefined,
}
```

Permette a Google Image Search di indicizzare le copertine degli articoli.

---

## Invarianti di sicurezza

- Nessuna pagina perde funzionalità interattiva (search, commenti, share).
- La skeleton di loading resta invariata — viene mostrata solo prima che `initialData` arrivi come prop (caso del fallback shell Firebase per slug `articolo`).
- Il fallback shell Firebase (`/articoli/articolo/`) rimane funzionante — `ArticolePageClient` con `initialArticle={null}` mostra il loading e fetcha client-side come ora.
- Nessun cambiamento visivo su nessuna pagina.
- Nessuna modifica alle Firestore rules o agli indici.

---

## Sequenza di deploy raccomandata

1. PR1 → review → merge → deploy (Firebase + Cloudflare)
2. Verificare con PageSpeed Insights + Rich Results Test che C1/C2/C3 siano risolti
3. PR2 → review → merge → deploy
4. Validare schema con Google Rich Results Test per BlogPosting e Person

---

_Spec scritta il 2026-05-29. Autore: Lanfranco Iachetti (don Lanfranco Iachetti, Parroco San Savino, Diocesi di San Benedetto del Tronto)._
