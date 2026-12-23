import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import ArticleFeed from '@/components/ArticleFeed';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import Pagination from '@/components/Pagination';
import PaginationLinks from '@/components/PaginationLinks';
import { getArticles, getAuthorById, getPopular, getSettings } from '@/lib/data';
import { breadcrumbLd, buildMetadata, itemListLd, organizationId, websiteId } from '@/lib/seo';
import { absoluteUrl, initials } from '@/lib/utils';

const PAGE_SIZE = 9;

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

function readPage(raw?: string): number {
  return Math.max(1, parseInt(raw || '1', 10) || 1);
}

function roleFor(role: string): string {
  return role === 'admin' ? 'Editor' : role === 'editor' ? 'Staff writer' : role;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const page = readPage((await searchParams).page);
  const [author, settings, { total }] = await Promise.all([
    getAuthorById(id),
    getSettings(),
    getArticles({ authorId: id, limit: 1 }),
  ]);
  if (!author || total === 0) return { title: 'Author not found', robots: { index: false, follow: true } };
  return buildMetadata({
    settings,
    title: page > 1 ? `${author.name} — Author — Page ${page}` : `${author.name} — Author`,
    description: author.bio || `Stories by ${author.name} on ${settings.site_name}.`,
    path: page > 1 ? `/author/${author.id}?page=${page}` : `/author/${author.id}`,
    type: 'profile',
  });
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { id } = await params;
  const page = readPage((await searchParams).page);
  const [author, settings] = await Promise.all([getAuthorById(id), getSettings()]);
  if (!author) notFound();

  const [{ items, total }, popular] = await Promise.all([
    getArticles({ authorId: author.id, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    getPopular(5),
  ]);
  if (total === 0) notFound();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > totalPages && page > 1) notFound();

  const roleLabel = roleFor(author.role);
  const bio = author.bio || `${author.name} writes about technology for ${settings.site_name}.`;
  const basePath = `/author/${author.id}`;
  const baseUrl = absoluteUrl(basePath);
  const pagePath = page > 1 ? `${basePath}?page=${page}` : basePath;
  const personId = `${baseUrl}#person`;

  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId,
    name: author.name,
    url: baseUrl,
    description: bio,
    image: author.avatar_url || undefined,
    jobTitle: roleLabel,
    worksFor: { '@id': organizationId() },
  };
  const profileLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${absoluteUrl(pagePath)}#webpage`,
    url: absoluteUrl(pagePath),
    name: `${author.name} — Author`,
    description: bio,
    inLanguage: 'en',
    isPartOf: { '@id': websiteId() },
    mainEntity: { '@id': personId },
    hasPart: itemListLd(items, (page - 1) * PAGE_SIZE + 1),
  };
  const crumbsLd = breadcrumbLd([
    { name: 'Home', path: '/' },
    { name: author.name, path: pagePath },
  ]);

  return (
    <div className="container">
      <PaginationLinks path={basePath} page={page} totalPages={totalPages} />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: author.name }]} />
      <header className="page-head">
        <div className="row" style={{ gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="avatar" style={{ width: 72, height: 72, fontSize: 22 }}>
            {author.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={author.avatar_url} alt={author.name} />
            ) : (
              initials(author.name)
            )}
          </span>
          <div>
            <span className="kicker">{roleLabel}</span>
            <h1 style={{ marginTop: 6 }}>{author.name}</h1>
            <p style={{ marginTop: 6 }}>{bio}</p>
          </div>
        </div>
        <div className="meta" style={{ marginTop: 14 }}>
          <span>{total} {total === 1 ? 'story' : 'stories'} published</span>
          {totalPages > 1 && (<><span className="meta-dot" /><span>Page {page} of {totalPages}</span></>)}
        </div>
      </header>

      <div className="home-layout">
        <div>
          {items.length ? (
            <>
              <ArticleFeed items={items} />
              <Pagination page={page} totalPages={totalPages} basePath={basePath} />
            </>
          ) : (
            <div className="empty">
              <h3>No stories yet</h3>
              <p>{author.name} hasn’t published anything here so far.</p>
              <Link href="/latest" className="btn btn--outline btn--sm" style={{ marginTop: 10 }}>Browse latest news</Link>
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
          <AdSlot slot="sidebar-sticky" />
        </aside>
      </div>
      <JsonLd data={[personLd, profileLd, crumbsLd]} />
    </div>
  );
}
