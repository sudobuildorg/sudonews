import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { after } from 'next/server';
import AdSlot from '@/components/AdSlot';
import ArticleBody from '@/components/ArticleBody';
import ArticleCard from '@/components/ArticleCard';
import Breadcrumbs from '@/components/Breadcrumbs';
import Comments from '@/components/Comments';
import { isOptimizable } from '@/components/CoverImage';
import JsonLd from '@/components/JsonLd';
import NewsletterForm from '@/components/NewsletterForm';
import ReadingProgress from '@/components/ReadingProgress';
import ShareBar from '@/components/ShareBar';
import { getArticleBySlug, getPopular, getRelated, getSettings, getTags, incrementViews } from '@/lib/data';
import { breadcrumbLd, buildMetadata, coverSeoImage, publisherLd, websiteId } from '@/lib/seo';
import { absoluteUrl, formatDate, formatDateTime, initials, readingTime, stripHtml, tagSlug, truncate } from '@/lib/utils';

interface PageParams {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { slug } = await params;
  const [article, settings] = await Promise.all([getArticleBySlug(slug), getSettings()]);
  if (!article || (article.status !== 'published' && article.status !== 'scheduled')) {
    return { title: 'Story not found', robots: { index: false, follow: true } };
  }

  const title = article.seo_title || article.title;
  const description = article.seo_description || article.dek || truncate(stripHtml(article.content), 160);
  // News headlines are editorial; only append the brand when the result still
  // fits search-snippet length. Longer titles are emitted as-is.
  const withBrand = `${title} · ${settings.site_name || 'Sudonews'}`;
  const absoluteTitle = withBrand.length > 60;

  return buildMetadata({
    settings,
    title,
    absoluteTitle,
    description,
    ogTitle: title,
    path: `/news/${article.slug}`,
    image: coverSeoImage(article.cover_image, article.title),
    type: 'article',
    article: {
      publishedTime: article.published_at || undefined,
      modifiedTime: article.updated_at || article.published_at || undefined,
      authors: article.author ? [article.author.name] : undefined,
      section: article.category?.name,
      tags: article.tags,
    },
  });
}

export default async function ArticlePage({ params }: PageParams) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (
    !article ||
    (article.status !== 'published' && article.status !== 'scheduled') ||
    !article.published_at ||
    new Date(article.published_at).getTime() > Date.now()
  ) {
    notFound();
  }

  const [related, popular, settings, tags] = await Promise.all([
    getRelated(article, 3),
    getPopular(5),
    getSettings(),
    getTags(12),
  ]);

  after(() => incrementViews(article.id));

  const url = absoluteUrl(`/news/${article.slug}`);
  const minutes = readingTime(article.content);
  const authorName = article.author?.name || 'Sudonews Staff';
  const publishedAt = article.published_at as string;
  const modifiedAt = article.updated_at || publishedAt;
  const wasUpdated =
    new Date(modifiedAt).getTime() - new Date(publishedAt).getTime() > 60 * 60 * 1000;
  const wordCount = stripHtml(article.content).split(/\s+/).filter(Boolean).length;
  const fallbackImage = absoluteUrl('/og-default.png');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    headline: truncate(article.title, 110),
    description: article.dek || truncate(stripHtml(article.content), 180),
    image: article.cover_image
      ? [
          {
            '@type': 'ImageObject',
            url: article.cover_image,
            width: 1000,
            height: 563,
            caption: article.title,
          },
        ]
      : [{ '@type': 'ImageObject', url: fallbackImage, width: 1200, height: 630, caption: article.title }],
    thumbnailUrl: article.cover_image || fallbackImage,
    datePublished: publishedAt,
    dateModified: modifiedAt,
    articleSection: article.category?.name || 'News',
    keywords: article.tags.join(', ') || undefined,
    wordCount,
    timeRequired: `PT${minutes}M`,
    inLanguage: 'en',
    isAccessibleForFree: true,
    author: {
      '@type': 'Person',
      name: authorName,
      url: article.author ? absoluteUrl(`/author/${article.author.id}`) : undefined,
    },
    publisher: publisherLd(settings),
    isPartOf: { '@id': websiteId() },
  };

  const breadcrumbsLd = breadcrumbLd([
    { name: 'Home', path: '/' },
    ...(article.category ? [{ name: article.category.name, path: `/category/${article.category.slug}` }] : []),
    { name: article.title, path: `/news/${article.slug}` },
  ]);

  return (
    <>
      <ReadingProgress />
      <div className="article-wrap container">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            ...(article.category ? [{ label: article.category.name, href: `/category/${article.category.slug}` }] : []),
            { label: truncate(article.title, 48) },
          ]}
        />

        <div className="article-grid">
          <ShareBar url={url} title={article.title} />

          <article className="article-main">
            <header>
              <div className="article-kicker">
                {article.is_breaking && <span className="badge badge--breaking">Breaking</span>}
                {article.category ? (
                  <Link href={`/category/${article.category.slug}`} className="kicker" style={{ color: article.category.color || undefined }}>
                    {article.category.name}
                  </Link>
                ) : (
                  <span className="kicker">News</span>
                )}
              </div>
              <h1 className="article-title">{article.title}</h1>
              {article.dek && <p className="article-dek">{article.dek}</p>}
              <div className="byline">
                <span className="avatar">{initials(authorName)}</span>
                <div>
                  <div className="byline-name">
                    {article.author ? <Link href={`/author/${article.author.id}`} rel="author">{authorName}</Link> : authorName}
                  </div>
                  <div className="byline-meta">
                    <time dateTime={publishedAt}>{formatDateTime(publishedAt)}</time> · {minutes} min read
                    {wasUpdated && (
                      <>
                        {' · '}
                        <span>
                          Updated <time dateTime={modifiedAt}>{formatDate(modifiedAt)}</time>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </header>

            {article.cover_image && (
              <figure className="article-hero">
                <div className="frame">
                  {isOptimizable(article.cover_image) ? (
                    <Image
                      src={article.cover_image}
                      alt={article.title}
                      width={1600}
                      height={900}
                      priority
                      sizes="(max-width: 900px) 100vw, 760px"
                      style={{ width: '100%', height: 'auto', aspectRatio: '16 / 9', objectFit: 'cover' }}
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={article.cover_image} alt={article.title} style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }} />
                  )}
                </div>
                {(article.cover_credit || article.category) && (
                  <figcaption>{article.cover_credit || `${article.category?.name || 'Sudonews'} — illustration`}</figcaption>
                )}
              </figure>
            )}

            <ArticleBody html={article.content} />

            {article.tags.length > 0 && (
              <div className="article-tags">
                {article.tags.map((tag) => (
                  <Link key={tag} href={`/tag/${tagSlug(tag)}`} className="tag">
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="author-box">
              <span className="avatar">{initials(authorName)}</span>
              <div>
                <h3>{authorName}</h3>
                <p>{article.author?.bio || `Reporter at ${settings.site_name}, covering technology across the United States and Europe.`}</p>
                {article.author && (
                  <Link href={`/author/${article.author.id}`} className="small" style={{ color: 'var(--brand)' }}>
                    More stories by {authorName.split(' ')[0]} →
                  </Link>
                )}
              </div>
            </div>

            <Comments articleId={article.id} />
          </article>

          <aside className="sidebar">
            <AdSlot slot="sidebar-top" />

            <div className="sidebar-box">
              <div className="sidebar-title">Most read</div>
              <ol className="trending">
                {popular.map((item, i) => (
                  <li className="trending-item" key={item.id}>
                    <span className="trending-index">{i + 1}</span>
                    <div>
                      <Link href={`/news/${item.slug}`} className="trending-title">
                        {item.title}
                      </Link>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="sidebar-box newsletter-card">
              <div className="sidebar-title">Newsletter</div>
              <h3>The Morning Brief</h3>
              <p>{settings.newsletter_prompt}</p>
              <NewsletterForm source="article-sidebar" />
            </div>

            <AdSlot slot="sidebar-sticky" />

            {tags.length > 0 && (
              <div className="sidebar-box">
                <div className="sidebar-title">Topics</div>
                <div className="row" style={{ gap: 6 }}>
                  {tags.map((t) => (
                    <Link key={t.tag} href={`/tag/${tagSlug(t.tag)}`} className="tag">
                      #{t.tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section className="container section" style={{ marginTop: 20 }}>
          <div className="section-head">
            <h2 className="section-title">{article.category ? `More in ${article.category.name}` : 'More stories'}</h2>
            {article.category && (
              <Link href={`/category/${article.category.slug}`} className="section-link">
                View section →
              </Link>
            )}
          </div>
          <div className="story-grid">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}

      <JsonLd data={[jsonLd, breadcrumbsLd]} />
    </>
  );
}
