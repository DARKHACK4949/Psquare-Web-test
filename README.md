# PSQUARE COMPANY website

Two regional editions, like apple.com and its regional sites:

| Edition       | Homepage | Contact               | `lang`  | Primary CTA     |
| ------------- | -------- | --------------------- | ------- | --------------- |
| Global        | `/`      | `/start-a-project`    | `en`    | Start a project |
| North America | `/na`    | `/na/start-a-project` | `en-CA` | Book a demo     |

Each edition is a route group with its own root layout (`src/app/(global)`, `src/app/(north-america)/na`), so
moving between them is a full page load. Pages are shared components (`src/components/pages/*`) that take a
`region` (`"global"` or `"na"`); region settings live in `src/lib/region.ts`. Every page carries hreflang alternates
(Global doubles as `x-default`), the sitemap lists both editions, and each edition links only to its own pages.
Unmatched URLs use `src/app/global-not-found.tsx`; old `/ca` links redirect to `/na` (`next.config.ts`).

Pages in both editions: Home, Work (+ case studies), Industries, Capabilities, Company (`/about`), Careers,
Start a project, Privacy, Terms, Sitemap.

Taking the site over: [`docs/developer-handover.md`](docs/developer-handover.md). The CMS (`/keystatic`):
[`docs/cms-handover.md`](docs/cms-handover.md).

## Stack

- Next.js 16 (App Router) · React 19 · strict TypeScript · CSS Modules
- GSAP + `@gsap/react` (`useGSAP`, ScrollTrigger, CustomEase `psq` = `cubic-bezier(.16,1,.3,1)`)
- Lenis smooth scrolling, synced to the GSAP ticker
- three.js / ShaderGradient for the homepage hero, the Company glass mark and the Careers badge
- React Hook Form + Zod (one schema shared by the form and the API route)
- Playwright e2e tests · ESLint · Prettier

## Run it

```bash
npm install
cp .env.example .env.local   # optional in dev
npm run dev                  # http://localhost:3000
```

Checks: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm run test:e2e`
(the e2e suite builds and starts the app itself; set `PW_CHROMIUM_PATH` to use a system Chromium).

## Layout

```
src/
  app/                    routes per edition, metadata, sitemap.ts, robots.ts, OG/Twitter images, api/contact
  styles/theme.css        all design tokens (colour, type, layout, shape, motion), light and dark
  content/                all copy and data: home/ (global, na, shared, landing), about, company, work,
                          case-studies, industries, capabilities, careers, contact, nav, legal/, sitemap
  components/pages        one component per page, shared by both editions
  components/sections     page sections, one folder per page (home, work, case, industries, capabilities,
                          company, careers, contact, legal) plus the shared NightHero
  components/layout       SiteNav, SiteFooter
  components/providers    Preloader, SmoothScroll (Lenis), PageReveal (scroll reveals), Analytics (consent)
  components/ui           Button, AppLink, Words, LoopVideo, ThemeToggle, SectionIndex, Glyph, BrandLight
  lib/                    region + site config, seo, motion, reveal (preloader handshake), theme, fonts,
                          analytics, contact schema, server/ (delivery, rate limit)
public/media              videos (WebM first, MP4 fallback), posters, scene images
public/images             logos, marks, photography (WebP)
design/                   the original handoff: HTML references, HANDOFF.md spec, CLAUDE.md design rules
tests/                    Playwright specs
```

### Adding a page

1. Build it as a component in `src/components/pages/` taking `region`, with metadata from
   `alternates(region, path)` in `src/lib/seo.ts`. Copy goes in `src/content/`.
2. Compose `SiteNav`, the page's hero and sections, `SiteFooter`, and `<PageReveal />`
   (`data-split` + `<Words>` on headings, `data-reveal` on blocks). Build links with `routesFor(region)`.
3. Add a thin `page.tsx` in both `src/app/(global)/<page>/` and `src/app/(north-america)/na/<page>/`.
4. Register both paths in `BUILT` in `src/lib/site.ts` and the path in `src/app/sitemap.ts`.

## Motion notes

- First load: the preloader fills the PSQUARE mark with the brand light while the first screen loads, then flies
  it into the nav logo. Scroll is locked until then; heroes start their intros on `onRevealed()`
  (`src/lib/reveal.ts`). Capped at 4.5s, with a 9s safety net; shorter on repeat visits in the same tab.
- Scroll-linked motion is GSAP/ScrollTrigger inside `useGSAP` + `gsap.matchMedia()`.
- `prefers-reduced-motion`: no Lenis, no pinning, scrubbing or loops; final states shown, the preloader fades.

## Contact form backend

`POST /api/contact` (multipart: `payload` JSON + optional `file`) validates with the shared Zod schema, drops
honeypot (`company_website`) submissions silently, rate-limits per IP (5 / 10 min, in-memory: swap for Redis/KV
when running multiple instances), uploads briefs to S3/R2 when configured, then delivers via Resend and/or a CRM
webhook. It only returns 200 once delivery succeeded; in production it returns 503 if no delivery channel is
configured. See `.env.example` for the variables.

## Analytics

Events `cta_book_demo_click` (any `[data-track]` link), `contact_type_change`, `contact_submit_success`,
`contact_submit_error` go to `window.dataLayer` only after the visitor accepts the cookie prompt. Point GTM (or
swap `track()` in `src/lib/analytics.ts`) at the provider the client confirms.

## Deploying (Vercel)

Import the repo, set the env vars from `.env.example` (at minimum `NEXT_PUBLIC_SITE_URL` and `RESEND_API_KEY` or
`CONTACT_WEBHOOK_URL`). Preview deployments per branch are on by default.
