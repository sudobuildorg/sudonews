import type { Metadata } from 'next';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import ArticleFeed from '@/components/ArticleFeed';
import NewsletterForm from '@/components/NewsletterForm';
import Pagination from '@/components/Pagination';
import { getArticles, getPopular, getSettings, getTags } from '@/lib/data';
import { truncate } from '@/lib/utils';

const PAGE_SIZE = 9;

interface Props {
  params: Promise<{ tag: string }>;
  searchParams: Promise<{ page?: string }>;
}

function readTag(raw: string): string {
  try {
    return decodeURIComponent(raw).toLowerCase().trim();
  } catch {
    return raw.toLowerCase().trim();
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = readTag((await params).tag);
  return {
    title: `#${tag}`,
    description: `Stories tagged ${tag} from Sudonews.`,
    alternates: { canonical: `/tag/${encodeURIComponent(tag)}` },
  };
}

export default async function TagPage({ params, searchParams }: Props) {
  const tag = readTag((await params).tag);
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);

  const [{ items, total }, popular, settings, tags] = await Promise.all([
    getArticles({ tag, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    getPopular(5),
    getSettings(),
    getTags(16),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="container">
      <header className="page-head">
        <span className="kicker">Topic</span>
        <h1 style={{ marginTop: 10 }}>#{tag}</h1>
        <p>Every story on Sudonews tagged “{tag}”, newest first.</p>
        <div className="meta" style={{ marginTop: 12 }}>
          <span>{total} {total === 1 ? 'story' : 'stories'}</span>
        </div>
      </header>

      <div className="home-layout">
        <div>
          {items.length ? (
            <>
              <ArticleFeed items={items} />
              <Pagination page={page} totalPages={totalPages} basePath={`/tag/${encodeURIComponent(tag)}`} />
            </>
          ) : (
            <div className="empty">
              <h3>No stories with this tag</h3>
              <p>Try one of the trending topics instead.</p>
              <div className="row" style={{ justifyContent: 'center', marginTop: 14 }}>
                {tags.slice(0, 8).map((t) => (
                  <Link key={t.tag} href={`/tag/${encodeURIComponent(t.tag)}`} className="tag">#{t.tag}</Link>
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
          <div className="sidebar-box newsletter-card">
            <div className="sidebar-title">Newsletter</div>
            <h3>The Morning Brief</h3>
            <p>{settings.newsletter_prompt}</p>
            <NewsletterForm source="tag-sidebar" />
          </div>
          <AdSlot slot="sidebar-sticky" />
        </aside>
      </div>
      <span hidden>{truncate(tag)}</span>
    </div>
  );
}
