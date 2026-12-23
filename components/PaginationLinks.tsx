import { absoluteUrl } from '@/lib/utils';

interface Props {
  /** Canonical page-1 path, e.g. `/category/ai`. */
  path: string;
  page: number;
  totalPages: number;
}

function pageHref(path: string, page: number): string {
  const base = absoluteUrl(path);
  return page <= 1 ? base : `${base}?page=${page}`;
}

/**
 * Self-contained prev/next pagination links. React 19 hoists these <link>
 * elements into <head> so crawlers see rel="prev"/rel="next" for paginated
 * archive, category, author and topic pages.
 */
export default function PaginationLinks({ path, page, totalPages }: Props) {
  return (
    <>
      {page > 1 && <link rel="prev" href={pageHref(path, page - 1)} />}
      {page < totalPages && <link rel="next" href={pageHref(path, page + 1)} />}
    </>
  );
}
