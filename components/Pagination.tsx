import Link from 'next/link';
import { IconChevronLeft, IconChevronRight } from './icons';

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  query?: Record<string, string | undefined>;
}

function hrefFor(basePath: string, query: Record<string, string | undefined>, page: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export default function Pagination({ page, totalPages, basePath, query = {} }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const list = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const items: Array<number | 'gap'> = [];
  for (const p of list) {
    const last = items[items.length - 1];
    if (typeof last === 'number' && p - last > 1) items.push('gap');
    items.push(p);
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <Link href={hrefFor(basePath, query, Math.max(1, page - 1))} className={`page-link${page <= 1 ? ' is-disabled' : ''}`} aria-label="Previous page">
        <IconChevronLeft width={16} height={16} />
      </Link>
      {items.map((item, i) =>
        item === 'gap' ? (
          <span key={`gap-${i}`} className="page-link is-disabled" aria-hidden="true">…</span>
        ) : (
          <Link
            key={item}
            href={hrefFor(basePath, query, item)}
            className={`page-link${item === page ? ' is-active' : ''}`}
            aria-current={item === page ? 'page' : undefined}
          >
            {item}
          </Link>
        ),
      )}
      <Link href={hrefFor(basePath, query, Math.min(totalPages, page + 1))} className={`page-link${page >= totalPages ? ' is-disabled' : ''}`} aria-label="Next page">
        <IconChevronRight width={16} height={16} />
      </Link>
    </nav>
  );
}
