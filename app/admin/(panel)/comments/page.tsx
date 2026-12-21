import Link from 'next/link';
import { ConfirmSubmit } from '@/components/admin/Buttons';
import { Notice, StatusBadge, Topbar } from '@/components/admin/ui';
import { deleteComment, setCommentStatus } from '@/lib/actions/moderation';
import { countComments, getComments } from '@/lib/data';
import { formatDateTime, timeAgo } from '@/lib/utils';

interface Props {
  searchParams: Promise<{ tab?: string; deleted?: string }>;
}

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'spam', label: 'Spam' },
  { key: 'all', label: 'All' },
];

export default async function AdminCommentsPage({ searchParams }: Props) {
  const { tab: rawTab, deleted } = await searchParams;
  const tab = TABS.some((t) => t.key === rawTab) ? (rawTab as string) : 'pending';

  const [comments, pending, approved, spam, all] = await Promise.all([
    getComments({ status: tab, limit: 200 }),
    countComments('pending'),
    countComments('approved'),
    countComments('spam'),
    countComments(),
  ]);
  const counts: Record<string, number> = { pending, approved, spam, all };

  return (
    <>
      <Topbar title="Comments" />
      <div className="admin-content">
        {deleted && <Notice type="success">Comment deleted.</Notice>}

        <div className="tabs" style={{ marginBottom: 16 }}>
          {TABS.map((t) => (
            <Link key={t.key} href={`/admin/comments?tab=${t.key}`} className={`tab${tab === t.key ? ' is-active' : ''}`}>
              {t.label} <span className="muted" style={{ marginLeft: 4 }}>{counts[t.key]}</span>
            </Link>
          ))}
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>{tab === 'all' ? 'All comments' : `${tab[0].toUpperCase()}${tab.slice(1)} comments`} ({comments.length})</h2>
              <p>Comments are held for moderation before they appear under a story.</p>
            </div>
          </div>
          <div className="panel-body panel-body--flush">
            {comments.length ? (
              comments.map((comment) => (
                <div key={comment.id} style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)' }}>
                  <div className="row" style={{ justifyContent: 'space-between', gap: 12, marginBottom: 6 }}>
                    <div className="row" style={{ gap: 8 }}>
                      <strong style={{ fontSize: 13.5 }}>{comment.name}</strong>
                      {comment.email && <span className="small muted">&lt;{comment.email}&gt;</span>}
                      <StatusBadge status={comment.status} />
                    </div>
                    <span className="small muted" title={formatDateTime(comment.created_at)}>{timeAgo(comment.created_at)}</span>
                  </div>
                  <p className="small muted" style={{ margin: '0 0 6px' }}>
                    on{' '}
                    <Link href={`/news/${comment.article?.slug || ''}`} target="_blank" style={{ color: 'var(--brand)' }}>
                      {comment.article?.title || 'a story'} ↗
                    </Link>
                  </p>
                  <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{comment.body}</p>
                  <div className="row" style={{ gap: 8 }}>
                    {comment.status !== 'approved' && (
                      <form action={setCommentStatus}>
                        <input type="hidden" name="id" value={comment.id} />
                        <input type="hidden" name="status" value="approved" />
                        <button type="submit" className="btn btn--primary btn--sm">Approve</button>
                      </form>
                    )}
                    {comment.status !== 'pending' && (
                      <form action={setCommentStatus}>
                        <input type="hidden" name="id" value={comment.id} />
                        <input type="hidden" name="status" value="pending" />
                        <button type="submit" className="btn btn--outline btn--sm">Hold for review</button>
                      </form>
                    )}
                    {comment.status !== 'spam' && (
                      <form action={setCommentStatus}>
                        <input type="hidden" name="id" value={comment.id} />
                        <input type="hidden" name="status" value="spam" />
                        <button type="submit" className="btn btn--outline btn--sm">Mark as spam</button>
                      </form>
                    )}
                    <form action={deleteComment} style={{ marginLeft: 'auto' }}>
                      <input type="hidden" name="id" value={comment.id} />
                      <ConfirmSubmit message={`Delete the comment by ${comment.name} permanently?`}>Delete</ConfirmSubmit>
                    </form>
                  </div>
                </div>
              ))
            ) : (
              <div className="panel-body">
                <p className="muted" style={{ margin: 0 }}>
                  {tab === 'pending' ? 'Nothing in the moderation queue — you’re all caught up.' : 'No comments in this view.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
