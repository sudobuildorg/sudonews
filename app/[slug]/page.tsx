import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import { getPageBySlug } from '@/lib/data';
import { formatDate, stripHtml, truncate } from '@/lib/utils';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPageBySlug((await params).slug);
  if (!page) return { title: 'Page not found' };
  const description = truncate(stripHtml(page.content), 160);
  return {
    title: page.title,
    description,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title: page.title, description, type: 'website' },
  };
}

export default async function StaticPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) notFound();

  return (
    <div className="article-wrap container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span aria-current="page" style={{ color: 'var(--muted)' }}>{page.title}</span>
      </nav>

      <div className="article-grid article-grid--2">
        <article className="article-main">
          <header style={{ marginBottom: 26 }}>
            <span className="kicker">Sudonews</span>
            <h1 className="article-title" style={{ marginTop: 12, fontSize: 'clamp(32px, 4vw, 46px)' }}>{page.title}</h1>
            <div className="meta" style={{ marginTop: 10 }}>
              <span>Last updated {formatDate(page.updated_at)}</span>
            </div>
          </header>

          <div className="article-body article-body--plain">
            <div className="article-chunk" dangerouslySetInnerHTML={{ __html: page.content }} />
          </div>
        </article>

        <aside className="sidebar">
          <AdSlot slot="sidebar-top" />
          <div className="sidebar-box">
            <div className="sidebar-title">Helpful links</div>
            <ul className="footer-list">
              <li><Link href="/about">About Sudonews</Link></li>
              <li><Link href="/editorial-policy">Editorial policy</Link></li>
              <li><Link href="/privacy-policy">Privacy policy</Link></li>
              <li><Link href="/cookie-policy">Cookie policy</Link></li>
              <li><Link href="/advertise">Advertise with us</Link></li>
              <li><Link href="/contact">Contact the newsroom</Link></li>
            </ul>
          </div>
          <AdSlot slot="sidebar-sticky" />
        </aside>
      </div>
    </div>
  );
}
