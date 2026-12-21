import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import ArticleFeed from '@/components/ArticleFeed';
import Pagination from '@/components/Pagination';
import { getArticles, getAuthorById, getPopular } from '@/lib/data';
import { initials, truncate } from '@/lib/utils';

const PAGE_SIZE = 9;

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await getAuthorById((await params).id);
  if (!author) return { title: 'Author not found' };
  return {
    title: `${author.name} — Author`,
    description: author.bio || `Stories by ${author.name} on Sudonews.`,
    alternates: { canonical: `/author/${author.id}` },
  };
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { page: pageParam } = await searchParams;
  const author = await getAuthorById(id);
  if (!author) notFound();

  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
  const [{ items, total }, popular] = await Promise.all([
    getArticles({ authorId: author.id, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    getPopular(5),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const roleLabel = author.role === 'admin' ? 'Editor' : author.role === 'editor' ? 'Staff writer' : author.role;

  return (
    <div className="container">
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
            <p style={{ marginTop: 6 }}>{author.bio || `${author.name} writes about technology for Sudonews.`}</p>
          </div>
        </div>
        <div className="meta" style={{ marginTop: 14 }}>
          <span>{total} {total === 1 ? 'story' : 'stories'} published</span>
        </div>
      </header>

      <div className="home-layout">
        <div>
          {items.length ? (
            <>
              <ArticleFeed items={items} />
              <Pagination page={page} totalPages={totalPages} basePath={`/author/${author.id}`} />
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
      <span hidden>{truncate(author.bio || author.name)}</span>
    </div>
  );
}
