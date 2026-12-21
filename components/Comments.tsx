import CommentForm from './CommentForm';
import { getApprovedComments, getSettings } from '@/lib/data';
import { timeAgo } from '@/lib/utils';

export default async function Comments({ articleId }: { articleId: string }) {
  const [comments, settings] = await Promise.all([getApprovedComments(articleId), getSettings()]);
  if (settings.comments_enabled === 'false') return null;

  return (
    <section className="comments" id="comments" aria-label="Comments">
      <h3>{comments.length > 0 ? `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}` : 'Join the discussion'}</h3>

      {comments.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          {comments.map((comment) => (
            <article className="comment" key={comment.id}>
              <div className="comment-head">
                <span className="comment-name">{comment.name}</span>
                <span className="comment-time">{timeAgo(comment.created_at)}</span>
              </div>
              <p className="comment-body" style={{ margin: 0, whiteSpace: 'pre-line' }}>{comment.body}</p>
            </article>
          ))}
        </div>
      )}

      <CommentForm articleId={articleId} />
    </section>
  );
}
