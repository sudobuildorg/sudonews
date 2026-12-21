# Sudonews — tech & news publication with newsroom CMS and region-aware AdSense

A production-ready editorial site built with **Next.js 16 (App Router)** and **Supabase** (Postgres, Auth, Storage), designed to be deployed on **Vercel** and read by audiences in the **United States and Europe**.

It includes a complete public news site, a password-protected newsroom admin, SEO for Google News, and an AdSense setup that serves different ad units to US, European and global readers — with a built-in GDPR consent banner and Google Consent Mode v2.

---

## Features

**Public site**

- Homepage with hero lead story, “The Brief”, latest grid, most-read sidebar, category rails, newsletter band and trending topics
- Article pages with reading progress, share bar, author box, related stories, comments and in-article ad slots
- Sections, tags, author pages, latest archive, search, pagination
- Static trust pages (`/about`, `/privacy-policy`, `/cookie-policy`, `/terms`, `/editorial-policy`, `/advertise`, `/contact`) managed from the admin
- Breaking news ticker, light/dark theme, single Global edition (ad slots use the global unit IDs), newsletter signup
- SEO: per-page metadata, Open Graph, Twitter cards, JSON-LD (`NewsArticle`, `BreadcrumbList`, `NewsMediaOrganization`, `WebSite`), `sitemap.xml`, Google News `news-sitemap.xml` (last 48h), `robots.txt`, `rss.xml`, `ads.txt`

**Admin (`/admin`)**

- Email + password login via Supabase Auth, gated by `ADMIN_EMAILS` allowlist or `admin` role
- Dashboard with stories, views, subscribers, comments, media and AdSense status
- Story CRUD with a visual block editor (plus HTML source tab), cover upload, tags, featured/breaking flags, scheduling
- Sections manager, static pages manager, media library (drag & drop uploads to Supabase Storage)
- Comment moderation (pending / approved / spam), subscribers list with CSV export, team profiles
- AdSense manager: publisher ID, per-region unit IDs for 10 slots × 3 regions, test mode, consent mode
- Site settings: brand, contact email, newsletter copy, footer note, socials, GA4 ID, comments toggle

**Region-aware advertising**

- Single Global edition (`EDITION = 'row'` in `lib/site.ts`). US / Europe auto-detection (cookie → Vercel geo header → `Accept-Language`) can be re-enabled there and in `components/EditionSwitcher.tsx`
- Each of 10 slots resolves a unit ID as **region-specific → global fallback → labelled placeholder**
- Placeholder boxes reserve the exact height of the live unit, protecting CLS
- **Consent:** EU/EEA/UK/CH visitors (or everyone, configurable) see a cookie banner on first visit; Google Consent Mode v2 defaults are set to *denied* before any Google script loads; ad code is only activated after “Accept all”
- **Test mode:** labelled placeholders showing edition, slot, unit ID and reserved size — turn off once AdSense approves you
- `/ads.txt` is generated automatically from the saved publisher ID

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack, React 19) |
| Language | TypeScript (strict) |
| Styling | Hand-written CSS design system (`app/globals.css`, `app/admin/admin.css`) — no Tailwind |
| Database / Auth / Storage | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) |
| Fonts | `next/font/google` — Newsreader (display) + Inter (UI) |
| Hosting | Vercel (Node runtime for `proxy.ts`) |

All database access happens server-side through a service-role Supabase client; the browser only ever holds the anon key (used solely for auth cookies). Row Level Security is enabled on every table as a safety net.

---

## Project structure

```
app/
  layout.tsx              root layout (fonts, metadata)
  (site)/                 public site: layout with header, ticker, footer, ads, consent
    page.tsx              home
    news/[slug]/          article page
    category/[slug]/      section hub
    tag/[tag]/            topic page
    author/[id]/          author archive
    latest/  search/      archive + search
    [slug]/               static trust pages from `pages`
  admin/
    login/                standalone sign-in
    (panel)/              authenticated newsroom (dashboard, articles, categories, pages,
                          media, comments, subscribers, ads, settings, team)
  api/                    consent, edition, newsletter, comments, admin upload, CSV export
  ads.txt/  rss.xml/  news-sitemap.xml/   route handlers
  sitemap.ts  robots.ts   metadata routes
components/               public components + components/admin/* (client widgets)
lib/
  data.ts                 all Supabase queries
  ads.ts  regions.ts  site.ts   region + consent + ad-slot logic
  auth.ts                 admin session + allowlist check
  actions/                server actions (auth, articles, taxonomy, settings, moderation)
  supabase/               service-role client + cookie-bound auth client
proxy.ts                  Next 16 proxy (session refresh + /admin gate)
supabase/migrations/0001_init.sql   schema, RLS, storage bucket, triggers
scripts/seed.mjs          starter content seeder
```

---

## 1. Local setup

Requirements: Node.js 20.9+ (tested on 24) and npm.

```bash
npm install
cp .env.example .env.local   # then fill in the values below
```

### Create a Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New project** (pick a region close to your readers, e.g. `us-east-1` or `eu-central-1`).
2. Open **SQL Editor → New query**, paste the whole of `supabase/migrations/0001_init.sql` and click **Run**. This creates:
   - tables: `settings`, `profiles`, `categories`, `articles`, `pages`, `media`, `comments`, `subscribers`
   - the profile auto-creation trigger on `auth.users`
   - the `increment_article_views` RPC
   - RLS policies
   - the public Storage bucket `media` (6 MB limit, images only)
3. Open **Project Settings → API Keys** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / publishable key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role / secret key** → `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose it or prefix it with `NEXT_PUBLIC_`)

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Anon key, used by `@supabase/ssr` for auth cookies |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Server-only key for all data access and Storage uploads |
| `NEXT_PUBLIC_SITE_URL` | prod | Canonical site URL, e.g. `https://news.sudobuild.org` (used for metadata, sitemap, RSS, JSON-LD) |
| `ADMIN_EMAILS` | recommended | Comma-separated emails allowed into `/admin` |
| `SEED_ADMIN_EMAIL` | optional | Admin email for `npm run seed` (default `sudobuildorg@gmail.com`) |
| `SEED_ADMIN_PASSWORD` | optional | Password for seeded users (otherwise a random one is printed once) |

Without Supabase variables the app still builds and shows a friendly setup screen explaining what to configure.

### Seed starter content

```bash
npm run seed
```

The seeder is idempotent and creates:

- 3 newsroom users — admin `sudobuildorg@gmail.com` (or `SEED_ADMIN_EMAIL`) plus two editors — with profiles
- 6 sections: AI, Cybersecurity, Startups, Policy & Regulation, Chips & Hardware, Big Tech
- 24 realistic, long-form starter stories across all six sections (current-dated, with headings, lists, quotes and tags — including one breaking story and three featured)
- 7 trust pages: About, Contact, Privacy Policy, Cookie Policy, Terms, Editorial Policy, Advertise
- default settings and an AdSense config in **test mode**
- sample comments (pending, approved, spam) and newsletter subscribers

It prints the admin email and password at the end. Existing articles/pages/settings are not overwritten.

### Run locally

```bash
npm run dev
```

- Public site: <http://localhost:3000>
- Admin: <http://localhost:3000/admin> (redirects to `/admin/login`)

```bash
npm run typecheck   # TypeScript
npm run build       # production build
npm run start       # serve the production build
```

---

## 2. Deploy to Vercel

1. Push this folder to a GitHub/GitLab/Bitbucket repository.
2. In [Vercel](https://vercel.com/new) → **Add New → Project** → import the repo. Next.js is auto-detected; no build settings need changing.
3. Under **Settings → Environment Variables**, add for *Production* (and *Preview* if you like):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` = `https://your-domain.com`
   - `ADMIN_EMAILS` = `you@your-domain.com`
4. Click **Deploy**.
5. After the first deploy, add your custom domain under **Settings → Domains**, then update `NEXT_PUBLIC_SITE_URL` to match and redeploy so canonical URLs, sitemaps and RSS use it.

> **Region detection on Vercel:** Vercel automatically sends `x-vercel-ip-country` to every function. Sudonews reads it to pick the edition (US → `us`, EU/EEA/UK/CH → `eu`, everything else → `row`). Readers can override it with the edition switcher in the top bar (`tp_edition` cookie). On other hosts the app falls back to `CF-IPCountry` if present, then `Accept-Language`, then global.

### Optional: Supabase Auth settings

- **Authentication → URL Configuration:** set *Site URL* to `https://your-domain.com`. No email redirects are needed for password sign-in.
- To add an editor later: **Authentication → Users → Add user → Create new user** (tick *Auto Confirm User*), then edit their profile under **Admin → Team**. Access requires the email in `ADMIN_EMAILS` **or** role `admin`.

---

## 3. Using the newsroom admin

| Area | What you can do |
| --- | --- |
| **Dashboard** | Counts of published/draft/scheduled stories, total views, subscribers, pending comments, media, recent activity, AdSense status |
| **Stories** | Filter by status; create/edit with headline, standfirst, visual editor + HTML tab, SEO fields, section, cover (URL or upload), credit, tags, featured/breaking, publish date, status (`draft`, `published`, `scheduled`, `archived`). Scheduled stories go live automatically once their date passes. |
| **Sections** | Add/edit/delete sections with accent colour, description and sort order |
| **Pages** | Edit the trust pages that AdSense/Google News reviewers look for; toggle footer link |
| **Media** | Drag & drop uploads to Supabase Storage; copy URLs; delete |
| **Comments** | Approve, hold, mark as spam or delete reader comments (all new comments are held as *pending*) |
| **Subscribers** | View the newsletter list and export CSV |
| **Ads & AdSense** | Publisher ID, 10 slots × 3 regions unit IDs, test mode, consent mode, launch checklist |
| **Site settings** | Brand name, tagline, description, contact email, newsletter copy, footer note, socials, GA4 ID, comments on/off |
| **Team** | Edit display names, bios, avatars and roles |

The editor sanitises HTML on save (strips scripts, iframes, forms, inline event handlers and `javascript:` URLs). In-article ad slots are inserted automatically after the 2nd and 5th paragraphs of every story.

---

## 4. AdSense setup (US + Europe + Global)

### How the placement logic works

```
AdsConfig = { client, enabled, testMode, npaOnDeny, slots: { us: {…}, eu: {…}, row: {…} } }
```

1. **Region** — resolved per request: `tp_edition` cookie → geo header → `Accept-Language` → `row`.
2. **Decision** —
   - `gdpr_mode = eu_only` (default): EU/EEA/UK/CH visitors need consent; others get personalised ads immediately.
   - `gdpr_mode = all`: every visitor needs consent.
   - `gdpr_mode = off`: ads always allowed (not recommended in the EU).
3. **Consent** — the banner stores `tp_consent=granted|denied` (180 days, `SameSite=Lax`). Until then, Consent Mode v2 defaults are `denied` and Google’s script is never loaded. “Cookie settings” in the footer reopens the banner.
4. **Unit resolution** — for slot *S* and region *R*: `slots[R][S]` → `slots.row[S]`. In live mode a slot with no bound unit ID (or a visitor who has not consented) renders nothing, so readers never see internal placeholder copy.
5. **Test mode** — when on, labelled placeholders are shown for every slot (even before a visitor consents — no ad script loads), showing edition, slot key and reserved size. Use it while your AdSense account is under review.

### The 10 inventory slots

| Slot key | Recommended size | Placement |
| --- | --- | --- |
| `top-leaderboard` | 970×90 / responsive | Every page, above the fold |
| `in-article-1` | Responsive | Article, after the 2nd paragraph |
| `in-article-2` | Responsive | Article, after the 5th paragraph |
| `home-mid` | 970×250 | Homepage between hero and latest grid |
| `home-native` | Native (autorelaxed) | Homepage latest-news grid |
| `sidebar-top` | 300×250 | Article and archive sidebars |
| `sidebar-sticky` | 300×600 | Article sidebar (sticky) |
| `feed-inline` | 728×90 | Section / latest feed, every 6 stories |
| `footer-leaderboard` | 970×90 | Every page, above the footer |
| `mobile-anchor` | 320×100 | Mobile only, sticky bottom |

### Approval checklist

1. Finish and personalise the trust pages and publish at least 25–30 substantial, original stories.
2. Apply to Google AdSense with your production domain.
3. While in review (and until approved), keep **Test mode** on. Placeholder boxes show where ads will appear without serving policy-violating blank units.
4. Verify these URLs resolve on your domain: `/ads.txt`, `/robots.txt`, `/sitemap.xml`, `/news-sitemap.xml`, `/rss.xml`.
5. Submit `/sitemap.xml` and `/news-sitemap.xml` in Google Search Console; submit your RSS feed where needed.
6. Once approved:
   - In AdSense, create **display ad units** — one per slot per region you want distinct inventory for (e.g. 3 in-article units × US/EU/Global).
   - In **Admin → Ads & AdSense**, paste `ca-pub-…` as the publisher ID and each unit’s `data-ad-slot` number into the table.
   - Turn **Test mode** off, keep **AdSense enabled** on, save.
   - Check `/ads.txt` — it should now read `google.com, pub-…, DIRECT, f08c47fec0942fa0`.

> **EU consent note:** Google requires publishers serving personalised ads in the EEA/UK to use a Google-certified CMP or to integrate with the IAB TCF. Sudonews ships a first-party consent gate with Consent Mode v2 that blocks ad scripts until acceptance (strict opt-in). If your AdSense account requires a certified CMP, register your domain there (e.g. Google’s own consent message) and set `gdpr_mode` to `off` so the built-in banner does not double up.

---

## 5. SEO & distribution

- `/sitemap.xml` — homepage, latest, sections, pages, authors, all published stories (up to 1000)
- `/news-sitemap.xml` — Google News sitemap for stories published in the last 48 hours
- `/rss.xml` — latest 30 stories with categories and creator
- `/robots.txt` — allows public pages, blocks `/admin`, `/api/`, `/search`
- `/ads.txt` — generated from the publisher ID
- Article JSON-LD includes headline, dek, image, dates, section, keywords, word count, author and publisher

Set `NEXT_PUBLIC_SITE_URL` in production so every canonical URL and feed link is absolute and correct.

---

## 6. Data model

| Table | Notes |
| --- | --- |
| `settings` | key/value store — site settings and `ads_config` JSON |
| `profiles` | 1:1 with `auth.users`; `role` is `admin` or `editor` |
| `categories` | sections: slug, name, description, colour, sort order |
| `articles` | slug (unique), title, dek, HTML content, cover, category, author, status, featured/breaking, `tags text[]`, SEO fields, views, `published_at` |
| `pages` | static pages keyed by slug |
| `media` | metadata for files in the `media` Storage bucket |
| `comments` | moderated (`pending`/`approved`/`spam`), linked to an article |
| `subscribers` | unique email list with source |

---

## 7. Security notes

- Service-role key is only read inside server components, server actions and route handlers.
- Admin gating happens twice: `proxy.ts` refreshes the Supabase session and bounces unauthenticated visitors from `/admin/*`; every panel page and server action additionally calls `getAdminUser()` / `requireAdmin()`.
- Upload route checks the admin session, MIME type and size (6 MB) before writing to Storage.
- RLS is enabled on all tables; anon can only read public content and approved comments.
- HTML from the editor and page editor is sanitised on save.

---

## 8. Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run seed` | Seed Supabase with starter content |

---

## 9. Going further

- Swap `lib/data.ts` `cache()` calls for explicit revalidation if you move to static rendering; today pages render per request because editions and consent are cookie/geo dependent.
- Add more regions by extending `Region` in `lib/types.ts` and the `REGIONS` list in the admin Ads page.
- Hook newsletter sign-ups to your ESP inside `app/api/newsletter/route.ts`.
