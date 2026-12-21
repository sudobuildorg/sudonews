import Link from 'next/link';
import { Notice, StatusBadge, Topbar } from '@/components/admin/ui';
import { IconArrowRight, IconPlus } from '@/components/icons';
import { AD_SLOTS, adsConfigFromSettings } from '@/lib/ads';
import { getArticles, getComments, getDashboardStats, getSettings, getSubscribers } from '@/lib/data';
import { compactNumber, formatDate, timeAgo } from '@/lib/utils';

export default async function DashboardPage() {
  const [stats, recentRes, pending, settings, subscribers] = await Promise.all([
    getDashboardStats(),
    getArticles({ status: 'all', limit: 7, orderBy: 'updated_at' }),
    getComments({ status: 'pending', limit: 4 }),
    getSettings(),
    getSubscribers(6),
  ]);

  const ads = adsConfigFromSettings(settings);
  const unitsFor = (region: 'us' | 'eu' | 'row') => AD_SLOTS.filter((s) => ads.slots[region][s.key]).length;
  const adsStatus = !ads.enabled ? 'Disabled' : ads.testMode ? 'Test mode — placeholders' : ads.client ? 'Live' : 'Placeholder (no publisher ID)';

  return (
    <>
      <Topbar title="Dashboard">
        <Link href="/admin/articles/new" className="btn btn--primary btn--sm">
          <IconPlus width={15} height={15} /> New story
        </Link>
      </Topbar>

      <div className="admin-content">
        {stats.pendingComments > 0 && (
          <Notice type="info">
            You have {stats.pendingComments} comment{stats.pendingComments === 1 ? '' : 's'} waiting for moderation.{' '}
            <Link href="/admin/comments" style={{ textDecoration: 'underline' }}>Review them</Link>.
          </Notice>
        )}

        <div className="stat-grid">
          <div className="stat">
            <span className="stat-label">Published</span>
            <span className="stat-value">{stats.published}</span>
            <span className="stat-sub">{stats.drafts} drafts · {stats.scheduled} scheduled</span>
          </div>
          <div className="stat">
            <span className="stat-label">Total views</span>
            <span className="stat-value">{compactNumber(stats.views)}</span>
            <span className="stat-sub">Across all stories</span>
          </div>
          <div className="stat">
            <span className="stat-label">Subscribers</span>
            <span className="stat-value">{stats.subscribers}</span>
            <span className="stat-sub">Newsletter list</span>
          </div>
          <div className="stat">
            <span className="stat-label">Comments</span>
            <span className="stat-value">{stats.pendingComments}</span>
            <span className="stat-sub">Pending moderation</span>
          </div>
          <div className="stat">
            <span className="stat-label">Media</span>
            <span className="stat-value">{stats.media}</span>
            <span className="stat-sub">Images in storage</span>
          </div>
        </div>

        <div className="article-form" style={{ gridTemplateColumns: 'minmax(0, 1fr) 340px' }}>
          <div>
            <div className="panel">
              <div className="panel-head">
                <h2>Recently updated stories</h2>
                <Link href="/admin/articles" className="btn btn--ghost btn--sm">
                  All stories <IconArrowRight width={14} height={14} />
                </Link>
              </div>
              <div className="panel-body panel-body--flush">
                {recentRes.items.length ? (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Story</th>
                          <th>Status</th>
                          <th>Updated</th>
                          <th style={{ textAlign: 'right' }}>Views</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentRes.items.map((article) => (
                          <tr key={article.id}>
                            <td>
                              <div className="t-title">
                                <Link href={`/admin/articles/${article.id}`}>{article.title}</Link>
                              </div>
                              <div className="t-sub">{article.category?.name || 'Uncategorised'} · {article.author?.name || 'Staff'}</div>
                            </td>
                            <td><StatusBadge status={article.status} /></td>
                            <td className="small muted" title={article.updated_at}>{timeAgo(article.updated_at)}</td>
                            <td style={{ textAlign: 'right' }}>{article.views.toLocaleString('en-US')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="panel-body">
                    <p className="muted" style={{ margin: 0 }}>
                      No stories yet. <Link href="/admin/articles/new" style={{ color: 'var(--brand)' }}>Write the first one</Link>.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Comments awaiting moderation</h2>
                <Link href="/admin/comments" className="btn btn--ghost btn--sm">
                  Moderate <IconArrowRight width={14} height={14} />
                </Link>
              </div>
              <div className="panel-body panel-body--flush">
                {pending.length ? (
                  pending.map((comment) => (
                    <div key={comment.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--line)' }}>
                      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                        <strong style={{ fontSize: 13 }}>{comment.name}</strong>
                        <span className="small muted">{timeAgo(comment.created_at)}</span>
                      </div>
                      <p className="small muted" style={{ margin: '0 0 4px' }}>
                        on <Link href={`/news/${comment.article?.slug || ''}`} style={{ color: 'var(--brand)' }}>{comment.article?.title || 'a story'}</Link>
                      </p>
                      <p style={{ margin: 0, fontSize: 13.5 }}>{comment.body}</p>
                    </div>
                  ))
                ) : (
                  <div className="panel-body">
                    <p className="muted" style={{ margin: 0 }}>Nothing in the queue — you’re all caught up.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="article-side">
            <div className="panel">
              <div className="panel-head">
                <h2>AdSense</h2>
              </div>
              <div className="panel-body">
                <div className="stack" style={{ gap: 12 }}>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="small muted">Status</span>
                    <span className={`badge badge--status ${ads.enabled && !ads.testMode && ads.client ? 'badge--published' : 'badge--scheduled'}`}>
                      {ads.testMode ? 'Test mode' : ads.enabled ? (ads.client ? 'Live' : 'No client ID') : 'Disabled'}
                    </span>
                  </div>
                  <div className="small muted">{adsStatus}</div>
                  <div className="divider" style={{ margin: '2px 0' }} />
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="small">United States units</span>
                    <strong>{unitsFor('us')} / {AD_SLOTS.length}</strong>
                  </div>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="small">Europe units</span>
                    <strong>{unitsFor('eu')} / {AD_SLOTS.length}</strong>
                  </div>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="small">Global fallback</span>
                    <strong>{unitsFor('row')} / {AD_SLOTS.length}</strong>
                  </div>
                  <Link href="/admin/ads" className="btn btn--outline btn--sm btn--block" style={{ marginTop: 6 }}>
                    Manage ad inventory
                  </Link>
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Newest subscribers</h2>
              </div>
              <div className="panel-body">
                {subscribers.length ? (
                  <div className="stack" style={{ gap: 10 }}>
                    {subscribers.map((s) => (
                      <div key={s.id} className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
                        <span className="small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.email}</span>
                        <span className="small muted" style={{ flex: 'none' }}>{formatDate(s.created_at)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="small muted" style={{ margin: 0 }}>No subscribers yet.</p>
                )}
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><h2>Quick actions</h2></div>
              <div className="panel-body stack">
                <Link href="/admin/articles/new" className="btn btn--primary btn--sm">Write a story</Link>
                <Link href="/admin/pages" className="btn btn--outline btn--sm">Edit trust pages</Link>
                <Link href="/admin/settings" className="btn btn--outline btn--sm">Site settings</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
