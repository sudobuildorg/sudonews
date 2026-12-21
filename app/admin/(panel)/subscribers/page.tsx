import { ConfirmSubmit } from '@/components/admin/Buttons';
import { Notice, Topbar } from '@/components/admin/ui';
import { IconDownload } from '@/components/icons';
import { deleteSubscriber } from '@/lib/actions/moderation';
import { countSubscribers, getSubscribers } from '@/lib/data';
import { formatDateTime } from '@/lib/utils';

interface Props {
  searchParams: Promise<{ deleted?: string }>;
}

export default async function AdminSubscribersPage({ searchParams }: Props) {
  const { deleted } = await searchParams;
  const [subscribers, total] = await Promise.all([getSubscribers(500), countSubscribers()]);

  return (
    <>
      <Topbar title="Subscribers">
        <a href="/api/admin/subscribers.csv" className="btn btn--outline btn--sm">
          <IconDownload width={15} height={15} /> Export CSV
        </a>
      </Topbar>

      <div className="admin-content">
        {deleted && <Notice type="success">Subscriber removed.</Notice>}

        <div className="stat-grid">
          <div className="stat">
            <span className="stat-label">Total subscribers</span>
            <span className="stat-value">{total.toLocaleString('en-US')}</span>
            <span className="stat-sub">Confirmed newsletter readers</span>
          </div>
          <div className="stat">
            <span className="stat-label">Showing</span>
            <span className="stat-value">{subscribers.length}</span>
            <span className="stat-sub">Most recent sign-ups</span>
          </div>
        </div>

        <Notice type="info">
          Newsletter sign-ups are collected from the site forms and stored in Supabase. Export the CSV any time to sync
          with Mailchimp, Buttondown, ConvertKit or your own sender — remember to include an unsubscribe link in every
          campaign (CAN-SPAM in the US, GDPR/PECR in Europe).
        </Notice>

        <div className="panel">
          <div className="panel-head">
            <h2>Newsletter list</h2>
          </div>
          <div className="panel-body panel-body--flush">
            {subscribers.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Source</th>
                      <th>Joined</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {subscribers.map((s) => (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 600, wordBreak: 'break-all' }}>{s.email}</td>
                        <td><span className="badge badge--status badge--approved">{s.status}</span></td>
                        <td className="small muted">{s.source || 'site'}</td>
                        <td className="small muted">{formatDateTime(s.created_at)}</td>
                        <td>
                          <div className="table-actions">
                            <form action={deleteSubscriber}>
                              <input type="hidden" name="id" value={s.id} />
                              <ConfirmSubmit message={`Remove ${s.email} from the newsletter list?`}>Remove</ConfirmSubmit>
                            </form>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="panel-body">
                <p className="muted" style={{ margin: 0 }}>No subscribers yet. Sign-ups from the homepage and article sidebars will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
