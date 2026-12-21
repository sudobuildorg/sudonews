import type { Metadata } from 'next';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import ArticleFeed from '@/components/ArticleFeed';
import NewsletterForm from '@/components/NewsletterForm';
import Pagination from '@/components/Pagination';
import { getArticles, getPopular, getSettings } from '@/lib/data';

const PAGE_SIZE = 10;

export const metadata: Metadata = {
  title: 'Latest news',
  description: 'Every story published on Sudonews, newest first — tech, AI, security, startups and policy from the US and Europe.',
  alternates: { canonical: '/latest' },
};

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function LatestPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);

  const [{ items, total }, popular, settings] = await Promise.all([
    getArticles({ limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    getPopular(5),
    getSettings(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="container">
      <header className="page-head">
        <span className="kicker">Archive</span>
        <h1 style={{ marginTop: 10 }}>Latest news</h1>
        <p>Everything we’ve published, newest first. {total.toLocaleString('en-US')} stories and counting.</p>
      </header>

      <div className="home-layout">
        <div>
          {items.length ? (
            <>
              <ArticleFeed items={items} />
              <Pagination page={page} totalPages={totalPages} basePath="/latest" />
            </>
          ) : (
            <div className="empty">
              <h3>No stories yet</h3>
              <p>Published stories will appear here.</p>
              <Link href="/admin" className="btn btn--primary btn--sm" style={{ marginTop: 10 }}>Open admin</Link>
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
          <div className="sidebar-box newsletter-card">
            <div className="sidebar-title">Newsletter</div>
            <h3>The Morning Brief</h3>
            <p>{settings.newsletter_prompt}</p>
            <NewsletterForm source="latest-sidebar" />
          </div>
          <AdSlot slot="sidebar-sticky" />
        </aside>
      </div>
    </div>
  );
}
