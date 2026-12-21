import { Fragment } from 'react';
import AdSlot from './AdSlot';

interface Segment {
  html: string;
  ad?: string;
}

/**
 * Splits article HTML after the 2nd and 5th closing paragraph and drops an
 * in-article AdSense slot in between. Content is sanitised on save in the admin.
 */
export function segmentArticleHtml(html: string): Segment[] {
  const parts = String(html || '').split(/(?<=<\/p>)/i);
  const out: Segment[] = [];
  let paragraphs = 0;
  let buffer = '';

  for (const part of parts) {
    buffer += part;
    if (/<\/p>\s*$/i.test(part)) {
      paragraphs += 1;
      if (paragraphs === 2) {
        out.push({ html: buffer, ad: 'in-article-1' });
        buffer = '';
      } else if (paragraphs === 5) {
        out.push({ html: buffer, ad: 'in-article-2' });
        buffer = '';
      }
    }
  }
  if (buffer.trim()) out.push({ html: buffer });
  return out;
}

export default function ArticleBody({ html }: { html: string }) {
  const segments = segmentArticleHtml(html);
  return (
    <div className="article-body">
      {segments.map((segment, index) => (
        <Fragment key={index}>
          <div className={index === 0 ? 'article-chunk article-chunk--first' : 'article-chunk'} dangerouslySetInnerHTML={{ __html: segment.html }} />
          {segment.ad && <AdSlot slot={segment.ad} />}
        </Fragment>
      ))}
    </div>
  );
}
