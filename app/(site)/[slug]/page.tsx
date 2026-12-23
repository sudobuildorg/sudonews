import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { getPageBySlug, getSettings } from '@/lib/data';
import { breadcrumbLd, buildMetadata, organizationId, websiteId } from '@/lib/seo';
import { absoluteUrl, formatDate, stripHtml, truncate } from '@/lib/utils';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const [page, settings] = await Promise.all([getPageBySlug(slug), getSettings()]);
  if (!page) return { title: 'Page not found', robots: { index: false, follow: true } };
  const description = truncate(stripHtml(page.content), 160);
  // Keep static-page titles descriptive enough for search snippets.
  const branded = `${page.title} · ${settings.site_name}`;
  const needsLongerTitle = branded.length < 30;
  return buildMetadata({
    settings,
    title: needsLongerTitle ? `${page.title} — tech news, analysis & opinion` : page.title,
    absoluteTitle: needsLongerTitle,
    description,
    path: `/${page.slug}`,
  });
}

export default async function StaticPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) notFound();

  const description = truncate(stripHtml(page.content), 160);
  const url = absoluteUrl(`/${page.slug}`);
  const webpageLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: page.title,
    description,
    inLanguage: 'en',
    dateModified: page.updated_at || undefined,
    isPartOf: { '@id': websiteId() },
    publisher: { '@id': organizationId() },
  };
  const crumbsLd = breadcrumbLd([
    { name: 'Home', path: '/' },
    { name: page.title, path: `/${page.slug}` },
  ]);

  return (
    <div className="article-wrap container">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: page.title }]} />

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
      <JsonLd data={[webpageLd, crumbsLd]} />
    </div>
  );
}
