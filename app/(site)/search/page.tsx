import type { Metadata } from 'next';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import ArticleFeed from '@/components/ArticleFeed';
import Pagination from '@/components/Pagination';
import SearchBox from '@/components/SearchBox';
import { getArticles, getPopular, getSettings, getTags } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import { tagSlug, truncate } from '@/lib/utils';

const PAGE_SIZE = 10;

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = ((await searchParams).q || '').trim();
  const settings = await getSettings();
  return buildMetadata({
    settings,
    title: q ? `Search results for “${truncate(q, 44)}”` : 'Search Sudonews — tech news & analysis',
    description: q
      ? `Search results for “${q}” on ${settings.site_name}.`
      : `Search ${settings.site_name} for tech news, AI, security, startups and policy.`,
    path: q ? `/search?q=${encodeURIComponent(q)}` : '/search',
    noindex: true,
  });
}

export default async function SearchPage({ searchParams }: Props) {
  const { q: rawQ, page: pageParam } = await searchParams;
  const q = String(rawQ || '').trim().slice(0, 80);
  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);

  const searching = q.length >= 2;
  const [{ items, total }, popular, tags] = await Promise.all([
    searching ? getArticles({ search: q, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }) : Promise.resolve({ items: [], total: 0 }),
    getPopular(5),
    getTags(14),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="container">
      <header className="page-head">
        <span className="kicker">Search</span>
        <h1 style={{ marginTop: 10 }}>{searching ? `Results for “${q}”` : 'Search Sudonews'}</h1>
        <div style={{ marginTop: 16, maxWidth: 520 }}>
          <SearchBox defaultValue={q} autoFocus />
        </div>
        {searching && (
          <div className="meta" style={{ marginTop: 12 }}>
            <span>{total} {total === 1 ? 'story' : 'stories'} found</span>
          </div>
        )}
      </header>

      <div className="home-layout">
        <div>
          {searching ? (
            items.length ? (
              <>
                <ArticleFeed items={items} />
                <Pagination page={page} totalPages={totalPages} basePath="/search" query={{ q }} />
              </>
            ) : (
              <div className="empty">
                <h3>No matches for “{q}”</h3>
                <p>Try a shorter phrase or one of the trending topics below.</p>
                <div className="row" style={{ justifyContent: 'center', marginTop: 14 }}>
                  {tags.slice(0, 8).map((t) => (
                    <Link key={t.tag} href={`/tag/${tagSlug(t.tag)}`} className="tag">#{t.tag}</Link>
                  ))}
                </div>
              </div>
            )
          ) : (
            <div className="empty">
              <h3>What are you looking for?</h3>
              <p>Search by headline, topic or keyword — try “chips”, “AI Act” or “cybersecurity”.</p>
              <div className="row" style={{ justifyContent: 'center', marginTop: 14 }}>
                {tags.slice(0, 10).map((t) => (
                  <Link key={t.tag} href={`/tag/${tagSlug(t.tag)}`} className="tag">#{t.tag}</Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="sidebar">
          <AdSlot slot="sidebar-top" />
          <div className="sidebar-box">
            <div className="sidebar-title">Most read</div>
            <ol className="trending">
              {popular.map((article, i) => (
                <li className="trending-item" key={article.id}>
                  <span className="trending-index">{i + 1}</span>
                  <div><Link href={`/news/${article.slug}`} className="trending-title">{article.title}</Link></div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
