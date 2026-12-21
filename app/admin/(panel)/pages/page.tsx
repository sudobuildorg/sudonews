import Link from 'next/link';
import { Notice, Topbar } from '@/components/admin/ui';
import { IconPlus } from '@/components/icons';
import { getPages } from '@/lib/data';
import { formatDate } from '@/lib/utils';

interface Props {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}

export default async function AdminPagesPage({ searchParams }: Props) {
  const { saved, deleted, error } = await searchParams;
  const pages = await getPages();

  return (
    <>
      <Topbar title="Pages">
        <Link href="/admin/pages/new" className="btn btn--primary btn--sm">
          <IconPlus width={15} height={15} /> New page
        </Link>
      </Topbar>

      <div className="admin-content">
        {saved && <Notice type="success">Page saved.</Notice>}
        {deleted && <Notice type="success">Page deleted.</Notice>}
        {error === 'title' && <Notice type="error">A page title is required.</Notice>}

        <Notice type="info">
          AdSense and Google News reviewers expect real trust pages: <strong>About</strong>, <strong>Contact</strong>,{' '}
          <strong>Privacy Policy</strong>, <strong>Cookie Policy</strong>, <strong>Terms</strong>, <strong>Editorial Policy</strong> and{' '}
          <strong>Advertise</strong>. Starter versions are seeded — edit them to match your organisation.
        </Notice>

        <div className="panel">
          <div className="panel-head">
            <h2>All pages ({pages.length})</h2>
          </div>
          <div className="panel-body panel-body--flush">
            {pages.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Page</th>
                      <th>URL</th>
                      <th>In footer</th>
                      <th>Updated</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {pages.map((page) => (
                      <tr key={page.id}>
                        <td className="t-title"><Link href={`/admin/pages/${page.id}`}>{page.title}</Link></td>
                        <td className="small muted">/{page.slug}</td>
                        <td>{page.show_in_footer ? <span className="badge badge--status badge--published">Footer</span> : <span className="small muted">Hidden</span>}</td>
                        <td className="small muted">{formatDate(page.updated_at)}</td>
                        <td>
                          <div className="table-actions">
                            <Link href={`/${page.slug}`} target="_blank" className="btn btn--ghost btn--sm">View</Link>
                            <Link href={`/admin/pages/${page.id}`} className="btn btn--outline btn--sm">Edit</Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="panel-body"><p className="muted" style={{ margin: 0 }}>No pages yet. Create About, Privacy and Contact first.</p></div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
