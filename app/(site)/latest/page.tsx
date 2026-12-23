import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import ArticleFeed from '@/components/ArticleFeed';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import NewsletterForm from '@/components/NewsletterForm';
import Pagination from '@/components/Pagination';
import PaginationLinks from '@/components/PaginationLinks';
import { getArticles, getPopular, getSettings } from '@/lib/data';
import { breadcrumbLd, buildMetadata, collectionPageLd } from '@/lib/seo';
import { absoluteUrl } from '@/lib/utils';

const PAGE_SIZE = 10;

interface Props {
  searchParams: Promise<{ page?: string }>;
}

function readPage(raw?: string): number {
  return Math.max(1, parseInt(raw || '1', 10) || 1);
}

function archiveDescription(page: number): string {
  return page > 1
    ? `Page ${page} of the Sudonews archive: the latest technology, AI, security, startup and policy stories from the US and Europe, newest first.`
    : 'Every story published on Sudonews, newest first — tech, AI, security, startups and policy from the US and Europe.';
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = readPage((await searchParams).page);
  const settings = await getSettings();
  const description = archiveDescription(page);
  return buildMetadata({
    settings,
    title: page > 1 ? `Latest tech news & analysis — Page ${page}` : 'Latest tech news & analysis',
    description,
    path: page > 1 ? `/latest?page=${page}` : '/latest',
  });
}

export default async function LatestPage({ searchParams }: Props) {
  const page = readPage((await searchParams).page);

  const [{ items, total }, popular, settings] = await Promise.all([
    getArticles({ limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    getPopular(5),
    getSettings(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > totalPages && page > 1) notFound();

  const description = archiveDescription(page);
  const pagePath = page > 1 ? `/latest?page=${page}` : '/latest';
  const listLd = collectionPageLd({
    url: absoluteUrl(pagePath),
    name: page > 1 ? `Latest news — Page ${page}` : 'Latest news',
    description,
    items,
    startPosition: (page - 1) * PAGE_SIZE + 1,
  });
  const crumbsLd = breadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'Latest news', path: pagePath },
  ]);

  return (
    <div className="container">
      <PaginationLinks path="/latest" page={page} totalPages={totalPages} />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Latest news' }]} />
      <header className="page-head">
        <span className="kicker">Archive</span>
        <h1 style={{ marginTop: 10 }}>Latest news{page > 1 ? ` — Page ${page}` : ''}</h1>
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
      <JsonLd data={[listLd, crumbsLd]} />
    </div>
  );
}
