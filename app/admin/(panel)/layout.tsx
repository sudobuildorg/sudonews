import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import '../admin.css';
import AdminNav from '@/components/admin/AdminNav';
import { IconExternal, IconLogout } from '@/components/icons';
import { getAdminUser } from '@/lib/auth';
import { countComments } from '@/lib/data';
import { logoutAction } from '@/lib/actions/auth';

export const metadata: Metadata = {
  title: { default: 'Newsroom', template: '%s · Sudonews Admin' },
  robots: { index: false, follow: false },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getAdminUser();
  if (!user) redirect('/admin/login');
  const pending = await countComments('pending');

  return (
    <div className="admin-body">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <Link href="/admin" className="admin-brand" aria-label="Sudonews Newsroom CMS">
            <img src="/sudonews-logo-dark.png" alt="Sudonews" className="admin-brand-logo" width={1200} height={187} />
            <small>Newsroom CMS</small>
          </Link>

          <AdminNav pendingComments={pending} />

          <div className="admin-sidebar-foot">
            <a href="/" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <IconExternal width={15} height={15} /> View live site
            </a>
            <form action={logoutAction}>
              <button
                type="submit"
                style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 0, padding: '6px 0', color: '#cbd5e1', cursor: 'pointer', fontSize: 12 }}
              >
                <IconLogout width={15} height={15} /> Sign out
              </button>
            </form>
            <div style={{ marginTop: 8, wordBreak: 'break-all' }}>{user.email}</div>
          </div>
        </aside>

        <div className="admin-main">{children}</div>
      </div>
    </div>
  );
}
