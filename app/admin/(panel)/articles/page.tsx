import Link from 'next/link';
import { Notice, StatusBadge, Topbar } from '@/components/admin/ui';
import Pagination from '@/components/Pagination';
import { IconPlus } from '@/components/icons';
import { getArticles, getCategories } from '@/lib/data';
import { compactNumber, timeAgo } from '@/lib/utils';
import type { ArticleStatus } from '@/lib/types';

const PAGE_SIZE = 15;
const TABS: Array<{ key: string; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'published', label: 'Published' },
  { key: 'draft', label: 'Drafts' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'archived', label: 'Archived' },
];

interface Props {
  searchParams: Promise<{ status?: string; page?: string; deleted?: string; saved?: string }>;
}

export default async function AdminArticlesPage({ searchParams }: Props) {
  const { status: rawStatus, page: rawPage, deleted } = await searchParams;
  const status = TABS.some((t) => t.key === rawStatus) ? (rawStatus as string) : 'all';
  const page = Math.max(1, parseInt(rawPage || '1', 10) || 1);

  const query = status === 'all'
    ? { status: 'all' as const, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, orderBy: 'updated_at' as const }
    : { status: status as ArticleStatus, exactStatus: true, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, orderBy: 'updated_at' as const };

  const [{ items, total }, categories] = await Promise.all([getArticles(query), getCategories()]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const categoryName = (id: string | null) => categories.find((c) => c.id === id)?.name || 'Uncategorised';

  return (
    <>
      <Topbar title="Stories">
        <Link href="/admin/articles/new" className="btn btn--primary btn--sm">
          <IconPlus width={15} height={15} /> New story
        </Link>
      </Topbar>

      <div className="admin-content">
        {deleted && <Notice type="success">Story deleted.</Notice>}

        <div className="tabs" style={{ marginBottom: 16 }}>
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={tab.key === 'all' ? '/admin/articles' : `/admin/articles?status=${tab.key}`}
              className={`tab${status === tab.key ? ' is-active' : ''}`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="panel">
          <div className="panel-body panel-body--flush">
            {items.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Story</th>
                      <th>Section</th>
                      <th>Status</th>
                      <th>Views</th>
                      <th>Updated</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((article) => (
                      <tr key={article.id}>
                        <td>
                          <div className="t-title">
                            <Link href={`/admin/articles/${article.id}`}>{article.title}</Link>
                            {article.is_featured && <span className="badge" style={{ marginLeft: 8 }}>Featured</span>}
                            {article.is_breaking && <span className="badge badge--breaking" style={{ marginLeft: 6 }}>Breaking</span>}
                          </div>
                          <div className="t-sub">/{article.slug}</div>
                        </td>
                        <td className="small">{article.category?.name || categoryName(article.category_id)}</td>
                        <td><StatusBadge status={article.status} /></td>
                        <td className="small">{compactNumber(article.views)}</td>
                        <td className="small muted" title={article.updated_at}>{timeAgo(article.updated_at)}</td>
                        <td>
                          <div className="table-actions">
                            {(article.status === 'published' || article.status === 'scheduled') && (
                              <Link href={`/news/${article.slug}`} target="_blank" className="btn btn--ghost btn--sm">View</Link>
                            )}
                            <Link href={`/admin/articles/${article.id}`} className="btn btn--outline btn--sm">Edit</Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="panel-body">
                <p className="muted" style={{ margin: 0 }}>No stories in this view yet.</p>
              </div>
            )}
          </div>
        </div>

        <Pagination page={page} totalPages={totalPages} basePath="/admin/articles" query={status === 'all' ? {} : { status }} />
      </div>
    </>
  );
}
