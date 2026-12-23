import Link from 'next/link';
import CoverImage from './CoverImage';
import { formatDate, readingTime } from '@/lib/utils';
import type { Article } from '@/lib/types';

type Variant = 'hero' | 'overlay' | 'standard' | 'compact' | 'minimal';

interface Props {
  article: Article;
  variant?: Variant;
  priority?: boolean;
  showDek?: boolean;
}

export function articleHref(article: Pick<Article, 'slug'>): string {
  return `/news/${article.slug}`;
}

function Kicker({ article, light = false }: { article: Article; light?: boolean }) {
  if (article.is_breaking) {
    return <span className="badge badge--breaking">Breaking</span>;
  }
  if (!article.category) {
    return <span className={`kicker${light ? ' kicker--light' : ''}`}>News</span>;
  }
  return (
    <Link
      href={`/category/${article.category.slug}`}
      className="kicker"
      style={light ? { color: '#fff' } : { color: article.category.color || undefined }}
    >
      {article.category.name}
    </Link>
  );
}

function Meta({ article, light = false }: { article: Article; light?: boolean }) {
  return (
    <div className="meta" style={light ? { color: 'rgba(255,255,255,0.78)' } : undefined}>
      {article.author?.name && <span>{article.author.name}</span>}
      {article.author?.name && article.published_at && <span className="meta-dot" />}
      {article.published_at && <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>}
      <span className="meta-dot" />
      <span>{readingTime(article.content)} min read</span>
    </div>
  );
}

export default function ArticleCard({ article, variant = 'standard', priority = false, showDek }: Props) {
  const href = articleHref(article);
  const title = article.title;
  const alt = article.cover_image ? title : `${article.category?.name || 'Sudonews'} illustration`;
  const dek = article.dek;
  const withDek = showDek ?? (variant === 'standard' || variant === 'hero' || variant === 'overlay');

  if (variant === 'hero') {
    return (
      <article className="card card--hero">
        <Link href={href} className="card-media" aria-label={title}>
          <CoverImage src={article.cover_image} alt={alt} priority={priority} seed={title} sizes="(max-width: 900px) 100vw, 62vw" />
        </Link>
        <div className="card-body">
          <Kicker article={article} />
          <h2 className="card-title">
            <Link href={href}>{title}</Link>
          </h2>
          {withDek && dek && <p className="card-dek">{dek}</p>}
          <Meta article={article} />
        </div>
      </article>
    );
  }

  if (variant === 'overlay') {
    return (
      <article className="card card--overlay">
        <Link href={href} className="card-media" aria-label={title} tabIndex={-1}>
          <CoverImage src={article.cover_image} alt={alt} seed={title} priority={priority} sizes="(max-width: 900px) 100vw, 38vw" />
        </Link>
        <div className="card-body">
          <Kicker article={article} light />
          <h3 className="card-title">
            <Link href={href}>{title}</Link>
          </h3>
          <Meta article={article} light />
        </div>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="card card--compact">
        <Link href={href} className="card-media" aria-label={title} tabIndex={-1}>
          <CoverImage src={article.cover_image} alt={alt} seed={title} sizes="104px" />
        </Link>
        <div className="card-body">
          <h3 className="card-title">
            <Link href={href}>{title}</Link>
          </h3>
          <div className="meta">
            {article.category && <span>{article.category.name}</span>}
            {article.category && article.published_at && <span className="meta-dot" />}
            {article.published_at && <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>}
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'minimal') {
    return (
      <article className="card">
        <div className="card-body">
          <Kicker article={article} />
          <h3 className="card-title" style={{ fontSize: 18 }}>
            <Link href={href}>{title}</Link>
          </h3>
          <Meta article={article} />
        </div>
      </article>
    );
  }

  return (
    <article className="card">
      <Link href={href} className="card-media" aria-label={title} tabIndex={-1}>
        <CoverImage src={article.cover_image} alt={alt} seed={title} priority={priority} />
      </Link>
      <div className="card-body">
        <Kicker article={article} />
        <h3 className="card-title">
          <Link href={href}>{title}</Link>
        </h3>
        {withDek && dek && <p className="card-dek">{dek}</p>}
        <Meta article={article} />
      </div>
    </article>
  );
}

export function ArticleListItem({ article, priority = false }: { article: Article; priority?: boolean }) {
  const href = articleHref(article);
  return (
    <article className="list-item">
      <Link href={href} className="card-media" aria-label={article.title} tabIndex={-1}>
        <CoverImage src={article.cover_image} alt={article.title} seed={article.title} priority={priority} sizes="(max-width: 700px) 100vw, 220px" />
      </Link>
      <div>
        <div className="row" style={{ marginBottom: 8 }}>
          {article.is_breaking && <span className="badge badge--breaking">Breaking</span>}
          {article.category ? (
            <Link href={`/category/${article.category.slug}`} className="kicker" style={{ color: article.category.color || undefined }}>
              {article.category.name}
            </Link>
          ) : (
            <span className="kicker">News</span>
          )}
        </div>
        <h2>
          <Link href={href}>{article.title}</Link>
        </h2>
        {article.dek && <p>{article.dek}</p>}
        <Meta article={article} />
      </div>
    </article>
  );
}
