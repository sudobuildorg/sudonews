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
import { getArticles, getPopular, getSettings, getTags, resolveTag } from '@/lib/data';
import { breadcrumbLd, buildMetadata, collectionPageLd } from '@/lib/seo';
import { absoluteUrl, tagSlug } from '@/lib/utils';

const PAGE_SIZE = 9;

interface Props {
  params: Promise<{ tag: string }>;
  searchParams: Promise<{ page?: string }>;
}

function readTag(raw: string): string {
  try {
    return tagSlug(decodeURIComponent(raw));
  } catch {
    return tagSlug(raw);
  }
}

function readPage(raw?: string): number {
  return Math.max(1, parseInt(raw || '1', 10) || 1);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const slug = readTag((await params).tag);
  const page = readPage((await searchParams).page);
  const [info, settings] = await Promise.all([resolveTag(slug), getSettings()]);
  if (!info) return { title: 'Topic not found', robots: { index: false, follow: true } };

  const description = `The latest news and analysis tagged “${info.label}” from ${settings.site_name} — ${info.count} ${info.count === 1 ? 'story' : 'stories'} covering the technology shaping the US and Europe.`;
  const path = page > 1 ? `/tag/${info.slug}?page=${page}` : `/tag/${info.slug}`;

  return buildMetadata({
    settings,
    title: page > 1 ? `Latest ${info.label} news & analysis — Page ${page}` : `Latest ${info.label} news & analysis`,
    description,
    path,
  });
}

export default async function TagPage({ params, searchParams }: Props) {
  const slug = readTag((await params).tag);
  const page = readPage((await searchParams).page);
  const [info, settings] = await Promise.all([resolveTag(slug), getSettings()]);
  if (!info) notFound();

  const [{ items, total }, popular, tags] = await Promise.all([
    getArticles({ tag: slug, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    getPopular(5),
    getTags(16),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (total === 0 || (page > totalPages && page > 1)) notFound();

  const basePath = `/tag/${info.slug}`;
  const pagePath = page > 1 ? `${basePath}?page=${page}` : basePath;
  const description = `The latest news and analysis tagged “${info.label}” from ${settings.site_name} — ${info.count} ${info.count === 1 ? 'story' : 'stories'} covering the technology shaping the US and Europe.`;
  const listLd = collectionPageLd({
    url: absoluteUrl(pagePath),
    name: `${info.label} news & analysis`,
    description,
    items,
    startPosition: (page - 1) * PAGE_SIZE + 1,
  });
  const crumbsLd = breadcrumbLd([
    { name: 'Home', path: '/' },
    { name: `#${info.label}`, path: pagePath },
  ]);

  return (
    <div className="container">
      <PaginationLinks path={basePath} page={page} totalPages={totalPages} />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: `#${info.label}` }]} />
      <header className="page-head">
        <span className="kicker">Topic</span>
        <h1 style={{ marginTop: 10 }}>#{info.label}</h1>
        <p>The latest {info.label} news and analysis from {settings.site_name} — every story tagged “{info.label}”, newest first.</p>
        <div className="meta" style={{ marginTop: 12 }}>
          <span>{total} {total === 1 ? 'story' : 'stories'}</span>
          {totalPages > 1 && (<><span className="meta-dot" /><span>Page {page} of {totalPages}</span></>)}
        </div>
      </header>

      <div className="home-layout">
        <div>
          <ArticleFeed items={items} />
          <Pagination page={page} totalPages={totalPages} basePath={basePath} />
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
            <NewsletterForm source={`tag-${info.slug}`} />
          </div>
          {tags.length > 0 && (
            <div className="sidebar-box">
              <div className="sidebar-title">Trending topics</div>
              <div className="row" style={{ gap: 6 }}>
                {tags.map((t) => (
                  <Link key={t.tag} href={`/tag/${tagSlug(t.tag)}`} className="tag">#{t.tag}</Link>
                ))}
              </div>
            </div>
          )}
          <AdSlot slot="sidebar-sticky" />
        </aside>
      </div>
      <JsonLd data={[listLd, crumbsLd]} />
    </div>
  );
}
