import type { Metadata } from 'next';
import Link from 'next/link';
import { Fragment } from 'react';
import AdSlot from '@/components/AdSlot';
import ArticleCard from '@/components/ArticleCard';
import JsonLd from '@/components/JsonLd';
import NewsletterForm from '@/components/NewsletterForm';
import { IconArrowRight } from '@/components/icons';
import { getArticles, getCategories, getPopular, getSettings, getTags } from '@/lib/data';
import { buildMetadata, collectionPageLd } from '@/lib/seo';
import { absoluteUrl, tagSlug, timeAgo } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildMetadata({
    settings,
    title: `${settings.site_name} — Tech news for the US & Europe`,
    absoluteTitle: true,
    description:
      'Breaking technology news, AI, cybersecurity, startups and policy — reported for readers in the United States and Europe.',
    path: '/',
  });
}

export default async function HomePage() {
  const [featuredRes, latestRes, popular, categories, settings, tags] = await Promise.all([
    getArticles({ featured: true, limit: 3 }),
    getArticles({ limit: 24 }),
    getPopular(5),
    getCategories(),
    getSettings(),
    getTags(10),
  ]);

  const latest = latestRes.items;
  const featured = featuredRes.items;

  if (!latest.length) {
    return (
      <div className="container section">
        <div className="empty">
          <h3>No stories published yet</h3>
          <p>
            The site is connected to Supabase but the newsroom is empty. Run <code>npm run seed</code> to load
            starter stories, or sign in to the admin and publish the first one.
          </p>
          <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
            <Link href="/admin" className="btn btn--primary">Open admin</Link>
            <Link href="/admin/articles/new" className="btn btn--outline">Write a story</Link>
          </div>
        </div>
      </div>
    );
  }

  const byId = new Map<string, (typeof latest)[number]>();
  for (const a of [...featured, ...latest]) if (!byId.has(a.id)) byId.set(a.id, a);
  const pool = [...byId.values()];

  const lead = pool[0];
  const side = pool.slice(1, 3);
  const heroIds = new Set([lead.id, ...side.map((a) => a.id)]);
  const rest = latest.filter((a) => !heroIds.has(a.id));
  const grid = rest.slice(0, 6);
  const brief = latest.slice(0, 5);

  const usedIds = new Set([...heroIds, ...grid.map((a) => a.id)]);

  // Section rails only show stories that are not already on the homepage above.
  const rails = (
    await Promise.all(
      categories.map(async (category) => ({
        category,
        items: (await getArticles({ categoryId: category.id, limit: 8 })).items
          .filter((a) => !usedIds.has(a.id))
          .slice(0, 4),
      })),
    )
  )
    .filter((rail) => rail.items.length >= 2)
    .slice(0, 2);

  const railIds = new Set(rails.flatMap((rail) => rail.items.map((a) => a.id)));
  const more = rest
    .filter((a) => !usedIds.has(a.id) && !railIds.has(a.id))
    .slice(0, 6);

  const homeJsonLd = collectionPageLd({
    url: absoluteUrl('/'),
    name: `${settings.site_name} — Tech news for the US & Europe`,
    description: settings.site_description,
    items: pool.slice(0, 20),
  });

  return (
    <>
      <section className="container">
        <h1 className="sr-only">{settings.site_name} — Tech news for the US &amp; Europe</h1>
        <div className="hero-grid">
          <ArticleCard article={lead} variant="hero" priority showDek />
          <div className="hero-side">
            {side.map((article) => (
              <ArticleCard key={article.id} article={article} variant="compact" />
            ))}
            <div className="sidebar-box" style={{ padding: '16px 18px' }}>
              <div className="sidebar-title">The Brief</div>
              <ul className="brief">
                {brief.map((article) => (
                  <li className="brief-item" key={article.id}>
                    <span className="brief-time">{timeAgo(article.published_at)}</span>
                    <Link href={`/news/${article.slug}`} className="brief-text">
                      {article.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <AdSlot slot="home-mid" />
      </div>

      <section className="container section">
        <div className="home-layout">
          <div>
            <div className="section-head">
              <h2 className="section-title">Latest news</h2>
              <Link href="/latest" className="section-link">
                All stories →
              </Link>
            </div>
            <div className="story-grid">
              {grid.map((article, index) => (
                <Fragment key={article.id}>
                  <ArticleCard article={article} priority={index < 2} />
                  {index === 2 && (
                    <div className="story-grid-ad">
                      <AdSlot slot="home-native" />
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
            {grid.length === 0 && (
              <p className="muted">More stories are on the way — <Link href="/latest" style={{ color: 'var(--brand)' }}>browse the archive</Link>.</p>
            )}
          </div>

          <aside className="sidebar">
            <div className="sidebar-box">
              <div className="sidebar-title">Most read</div>
              <ol className="trending">
                {popular.map((article, i) => (
                  <li className="trending-item" key={article.id}>
                    <span className="trending-index">{i + 1}</span>
                    <div>
                      <Link href={`/news/${article.slug}`} className="trending-title">
                        {article.title}
                      </Link>
                      <div className="meta" style={{ marginTop: 4 }}>
                        {article.category && <span>{article.category.name}</span>}
                        <span className="meta-dot" />
                        <span>{article.views.toLocaleString('en-US')} views</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="sidebar-box newsletter-card" id="newsletter">
              <div className="sidebar-title">Newsletter</div>
              <h3>The Morning Brief</h3>
              <p>{settings.newsletter_prompt} Free, and easy to unsubscribe.</p>
              <NewsletterForm source="home-sidebar" />
            </div>

            <AdSlot slot="sidebar-top" />
          </aside>
        </div>
      </section>

      {rails.map((rail) => (
        <section key={rail.category.id} className="container section">
          <div className="section-head">
            <h2 className="section-title" style={{ ['--dot' as string]: rail.category.color }}>
              {rail.category.name}
            </h2>
            <Link href={`/category/${rail.category.slug}`} className="section-link">
              More in {rail.category.name} →
            </Link>
          </div>
          <div className="story-grid story-grid--4">
            {rail.items.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      ))}

      {more.length >= 2 && (
        <section className="container section">
          <div className="section-head">
            <h2 className="section-title">More stories</h2>
            <Link href="/latest" className="section-link">
              Browse the archive →
            </Link>
          </div>
          <div className="story-grid">
            {more.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}

      <section className="container section">
        <div className="promo">
          <div>
            <span className="kicker">The Morning Brief</span>
            <h3 style={{ marginTop: 10 }}>One sharp tech briefing, every weekday morning.</h3>
            <p>
              What matters in AI, chips, security and policy across Washington, Brussels and the Valley —
              read in five minutes. Join readers across the US and Europe.
            </p>
          </div>
          <div style={{ minWidth: 280 }}>
            <NewsletterForm source="home-promo" />
          </div>
        </div>
      </section>

      <JsonLd data={homeJsonLd} />

      {tags.length > 0 && (
        <section className="container section">
          <div className="section-head">
            <h2 className="section-title">Trending topics</h2>
            <Link href="/latest" className="section-link">
              Browse all <IconArrowRight width={13} height={13} style={{ display: 'inline', verticalAlign: '-2px' }} />
            </Link>
          </div>
          <div className="article-tags" style={{ marginTop: 0 }}>
            {tags.map((t) => (
              <Link key={t.tag} href={`/tag/${tagSlug(t.tag)}`} className="tag">
                #{t.tag} <span className="muted" style={{ marginLeft: 6 }}>{t.count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
