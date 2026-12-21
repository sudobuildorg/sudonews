import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import ArticleFeed from '@/components/ArticleFeed';
import NewsletterForm from '@/components/NewsletterForm';
import Pagination from '@/components/Pagination';
import { getArticles, getCategories, getCategoryBySlug, getPopular, getSettings } from '@/lib/data';
import { truncate } from '@/lib/utils';

const PAGE_SIZE = 9;

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: 'Section not found' };
  return {
    title: `${category.name} news`,
    description: category.description || `The latest ${category.name} news and analysis from Sudonews.`,
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: { title: `${category.name} news · Sudonews`, description: category.description || undefined },
  };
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

  return (
    <div className="container">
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
              <Pagination page={page} totalPages={totalPages} basePath={`/category/${category.slug}`} />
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
      <span hidden>{truncate(category.description)}</span>
    </div>
  );
}
