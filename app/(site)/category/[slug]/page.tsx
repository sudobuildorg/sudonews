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
import { getArticles, getCategories, getCategoryBySlug, getPopular, getSettings } from '@/lib/data';
import { breadcrumbLd, buildMetadata, collectionPageLd } from '@/lib/seo';
import { absoluteUrl } from '@/lib/utils';

const PAGE_SIZE = 9;

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
  const [category, settings] = await Promise.all([getCategoryBySlug(slug), getSettings()]);
  if (!category) return { title: 'Section not found', robots: { index: false, follow: true } };
  const description =
    category.description || `The latest ${category.name} news and analysis from ${settings.site_name}.`;
  return buildMetadata({
    settings,
    title: page > 1 ? `${category.name} news & analysis — Page ${page}` : `${category.name} news & analysis`,
    description,
    path: page > 1 ? `/category/${category.slug}?page=${page}` : `/category/${category.slug}`,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
  const [{ items, total }, popular, categories, settings] = await Promise.all([
    getArticles({ categoryId: category.id, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    getPopular(5),
    getCategories(),
    getSettings(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > totalPages && page > 1) notFound();

  const basePath = `/category/${category.slug}`;
  const pagePath = page > 1 ? `${basePath}?page=${page}` : basePath;
  const description =
    category.description || `The latest ${category.name} news and analysis from ${settings.site_name}.`;
  const listLd = collectionPageLd({
    url: absoluteUrl(pagePath),
    name: `${category.name} news & analysis`,
    description,
    items,
    startPosition: (page - 1) * PAGE_SIZE + 1,
  });
  const crumbsLd = breadcrumbLd([
    { name: 'Home', path: '/' },
    { name: category.name, path: basePath },
  ]);

  return (
    <div className="container">
      <PaginationLinks path={basePath} page={page} totalPages={totalPages} />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: category.name }]} />
      <header className="page-head">
        <span className="kicker" style={{ color: category.color || undefined }}>Section</span>
        <h1 style={{ marginTop: 10 }}>{category.name}</h1>
        {category.description && <p>{category.description}</p>}
        <div className="meta" style={{ marginTop: 12 }}>
          <span>{total} {total === 1 ? 'story' : 'stories'}</span>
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
              <h3>Nothing here yet</h3>
              <p>No stories have been published in {category.name} yet.</p>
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
                  <div>
                    <Link href={`/news/${article.slug}`} className="trending-title">{article.title}</Link>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="sidebar-box newsletter-card">
            <div className="sidebar-title">Newsletter</div>
            <h3>The Morning Brief</h3>
            <p>{settings.newsletter_prompt}</p>
            <NewsletterForm source={`category-${category.slug}`} />
          </div>
          <div className="sidebar-box">
            <div className="sidebar-title">Sections</div>
            <div className="row" style={{ gap: 6 }}>
              {categories.map((c) => (
                <Link key={c.id} href={`/category/${c.slug}`} className="tag" style={c.id === category.id ? { borderColor: 'var(--brand)', color: 'var(--brand)' } : undefined}>
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
          <AdSlot slot="sidebar-sticky" />
        </aside>
      </div>
      <JsonLd data={[listLd, crumbsLd]} />
    </div>
  );
}
