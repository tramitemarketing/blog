# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project: IMMAGINARE

Personal blog (brand: **IMMAGINARE**, domain: `immaginare.org`) built with Next.js + Firebase, deployable to either Firebase Hosting (static export) or Cloudflare Workers.

**Stack:** Next.js 16.2.4, React 19, TypeScript, Tailwind CSS v4, Firebase (Firestore + Auth + Hosting), Tiptap v3 rich-text editor, OpenNext for Cloudflare.

## Commands

```bash
npm run dev          # Dev server → http://localhost:3000
npm run build        # Static export to out/ (Firebase Hosting)
npm run deploy       # build + firebase deploy --only hosting

npm run build:cf     # Build for Cloudflare Workers → .open-next/
npm run preview      # Preview Cloudflare build locally
npm run deploy:cf    # Deploy to Cloudflare via wrangler
```

No test runner is configured. Type-check only: `npx tsc --noEmit`.

Deploy Firestore rules independently: `firebase deploy --only firestore:rules`

## Architecture

### Two deployment targets

**Firebase Hosting** (`npm run build`): requires `NEXT_OUTPUT=export` in `.env.local` — `next.config.ts` reads this env var to conditionally add `output: 'export'`, turning every page into a static HTML file in `out/`. Firebase Hosting rewrites (`firebase.json`) serve a fallback shell for dynamic article URLs not in the prerender.

**Cloudflare Workers** (`npm run build:cf`): `open-next.config.ts` uses `@opennextjs/cloudflare` to build a Worker in `.open-next/`. Firebase config is injected as `vars` in `wrangler.jsonc`. The `functions/api/subscribe.ts` Cloudflare Worker handles newsletter subscriptions via Resend (not currently wired to the Brevo widget).

### Server / Client page split pattern

Every route uses two files: a Server Component (`page.tsx`) responsible for `generateStaticParams`, `generateMetadata`, and JSON-LD schema injection; and a Client Component (`*PageClient.tsx` or `*Client.tsx`) that fetches data from Firebase at runtime using `useEffect`. The Server Component renders only the `<script type="application/ld+json">` tag plus the client wrapper — no article HTML. This means all visible content is loaded client-side from Firestore, even for statically pre-rendered slugs.

### Static export + Firebase rewrite pattern

For dynamic article slugs, `generateStaticParams` in `src/app/articoli/[slug]/page.tsx` pre-renders every published article at build time and always includes a fallback `articolo` slug. Firebase Hosting rewrites (`firebase.json`) serve the fallback shell for articles published after the last build.

### Data layer (`src/lib/`)

- `firebase.ts` — initialises Firebase app once (singleton guard). Logs warnings for missing env vars instead of throwing, so the build doesn't break without `.env.local`.
- `firestore.ts` — all Firestore reads/writes. Uses `firebase/firestore/lite` (smaller bundle). Has a module-level `publishedArticlesCache` that `generateStaticParams` benefits from at build time; call `invalidateArticlesCache()` after saving articles.
- `auth.ts` — lazy `getAuth()` wrapper (avoids calling `getAuth` at module evaluation time, which breaks static export).

### Firestore collections

| Collection | Purpose |
|---|---|
| `articles` | Blog posts — document id === slug |
| `comments` | Reader comments — status: `pending` / `approved` / `rejected` |
| `config/citazione` | Single-document: quote of the day |
| `config/biografia` | Single-document: biography HTML content |

### Auth & admin

Auth uses Firebase Email/Password + Google. The `useAuth` hook (`src/hooks/useAuth.ts`) subscribes to `onAuthStateChanged`. `src/app/admin/layout.tsx` is a Client Component that redirects unauthenticated users to `/admin/login`. Admin routes: `/admin` (article list), `/admin/articoli/nuovo`, `/admin/articoli/[id]`, `/admin/commenti`, `/admin/config`.

### Routing structure

| Route | Notes |
|---|---|
| `/` | Home — HeroSection, ArticleCarousel, BioTeaser, BrevoWidget |
| `/articoli` | Article list with search |
| `/articoli/[slug]` | Article page — static + fallback shell |
| `/biografia` | Biography page |
| `/admin/*` | Protected admin panel (dark violet theme) |

### Component organisation

Components are split by domain: `src/components/layout/` (Navbar, Footer, Search), `src/components/home/`, `src/components/articoli/`, `src/components/article/` (single article view), `src/components/admin/`.

The Navbar is split into `Navbar.tsx` (desktop) + `MobileNavbar.tsx`, wrapped by `NavbarWrapper.tsx` (Client Component that decides which to render based on `useIsMobile()`). Search follows the same pattern: `SearchWrapper.tsx` → `SearchOverlay.tsx` (desktop) / `MobileSearchSheet.tsx` (mobile).

### Styling

Tailwind CSS v4 with custom design tokens defined in `src/app/globals.css` under `@theme`. Two visual identities coexist:
- **Public site (A1 Audace):** imperial blue (`#11296b`) + mustard (`#ffdb57`) palette, `paper`/`ink` backgrounds, fonts: Cormorant Garamond + Inter.
- **Admin panel (legacy dark):** violet-night palette (`viola-profondo`, `viola-notte`, `oro`, `ghiaccio`).

Article body HTML (rendered from Tiptap) is styled via the `.article-body` class in `globals.css` — not Tailwind utilities, since the content is dynamic HTML. Entrance animations use `.enter` + `.enter-d0`–`.enter-d6` stagger classes (defined in `globals.css`), respecting `prefers-reduced-motion`.

### Rich-text editor

Tiptap v3 (`src/components/admin/TiptapEditor.tsx`) is used in the admin article editor. Content is stored as HTML strings in Firestore and rendered via `dangerouslySetInnerHTML` in `ArticleBody.tsx`.

### Environment variables

All Firebase config values are `NEXT_PUBLIC_FIREBASE_*`. Optional: `NEXT_PUBLIC_GA_MEASUREMENT_ID`. `NEXT_PUBLIC_SITE_URL` sets the canonical domain (defaults to `https://immaginare.org` if absent — used for OG tags and JSON-LD). Set `NEXT_OUTPUT=export` in `.env.local` to enable static export for Firebase Hosting. Copy `.env.local.example` → `.env.local` to develop locally. For Cloudflare deployment, the same vars are declared in `wrangler.jsonc` under `vars`.
