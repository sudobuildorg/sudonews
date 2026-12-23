import { Fragment } from 'react';
import AdSlot from './AdSlot';
import { ArticleListItem } from './ArticleCard';
import type { Article } from '@/lib/types';

/** Vertical story feed with an in-feed AdSense slot after every 6 stories. */
export default function ArticleFeed({ items }: { items: Article[] }) {
  return (
    <div className="feed">
      {items.map((article, index) => (
        <Fragment key={article.id}>
          <ArticleListItem article={article} priority={index === 0} />
          {(index + 1) % 6 === 0 && index !== items.length - 1 && <AdSlot slot="feed-inline" />}
        </Fragment>
      ))}
    </div>
  );
}
