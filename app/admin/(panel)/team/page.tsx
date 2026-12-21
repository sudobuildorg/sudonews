import { SubmitButton } from '@/components/admin/Buttons';
import { Notice, Topbar } from '@/components/admin/ui';
import { updateProfile } from '@/lib/actions/moderation';
import { adminEmails, getAdminUser } from '@/lib/auth';
import { getAuthors } from '@/lib/data';
import { initials } from '@/lib/utils';

interface Props {
  searchParams: Promise<{ saved?: string }>;
}

export default async function AdminTeamPage({ searchParams }: Props) {
  const { saved } = await searchParams;
  const [team, me] = await Promise.all([getAuthors(), getAdminUser()]);
  const allowlist = adminEmails();

  return (
    <>
      <Topbar title="Team" />
      <div className="admin-content">
        {saved && <Notice type="success">Team profile saved.</Notice>}

        <Notice type="info">
          <strong>How access works.</strong> Accounts are created in <strong>Supabase → Authentication → Users</strong>{' '}
          (use “Add user” with email + password, or send an invite). A signed-in user can enter <code>/admin</code> if
          their email is in the <code>ADMIN_EMAILS</code> environment variable or their profile role is <strong>admin</strong>.
          New users automatically get a profile row through a database trigger — edit the details below.
        </Notice>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Newsroom profiles ({team.length})</h2>
              <p>Names, bios and avatars appear on bylines, author pages and in article structured data.</p>
            </div>
          </div>
          <div className="panel-body panel-body--flush">
            {team.length ? (
              team.map((member) => {
                const isMe = me?.id === member.id;
                const listed = member.email ? allowlist.includes(member.email.toLowerCase()) : false;
                return (
                  <form key={member.id} action={updateProfile} style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
                    <input type="hidden" name="id" value={member.id} />
                    <div className="row" style={{ gap: 14, alignItems: 'flex-start', marginBottom: 12 }}>
                      <span className="avatar" style={{ width: 44, height: 44, fontSize: 15, flex: 'none' }}>
                        {member.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={member.avatar_url} alt={member.name} />
                        ) : (
                          initials(member.name)
                        )}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="row" style={{ gap: 8 }}>
                          <strong>{member.name || 'Unnamed editor'}</strong>
                          {isMe && <span className="badge badge--status badge--published">You</span>}
                          {member.role === 'admin' && <span className="badge badge--status badge--scheduled">Admin</span>}
                          {listed && <span className="badge badge--status">Allowlisted</span>}
                        </div>
                        <div className="small muted" style={{ marginTop: 2, wordBreak: 'break-all' }}>
                          {member.email || 'No email on profile'}
                        </div>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="form-row">
                        <label className="label">Display name</label>
                        <input name="name" className="input" defaultValue={member.name} required maxLength={80} />
                      </div>
                      <div className="form-row">
                        <label className="label">Role</label>
                        <select name="role" className="select" defaultValue={member.role === 'admin' ? 'admin' : 'editor'}>
                          <option value="editor">Editor — can sign in and publish</option>
                          <option value="admin">Admin — full access, can manage settings</option>
                        </select>
                      </div>
                      <div className="form-row" style={{ gridColumn: '1 / -1' }}>
                        <label className="label">Short bio</label>
                        <textarea name="bio" className="textarea" style={{ minHeight: 62 }} defaultValue={member.bio || ''} maxLength={500} placeholder="Covers AI policy and European tech for Sudonews." />
                      </div>
                      <div className="form-row" style={{ gridColumn: '1 / -1', marginBottom: 8 }}>
                        <label className="label">Avatar URL</label>
                        <input name="avatar_url" type="url" className="input" defaultValue={member.avatar_url || ''} placeholder="https://…/portrait.jpg" />
                      </div>
                    </div>
                    <SubmitButton className="btn btn--primary btn--sm">Save profile</SubmitButton>
                  </form>
                );
              })
            ) : (
              <div className="panel-body">
                <p className="muted" style={{ margin: 0 }}>No profiles yet. Create your first user in Supabase → Authentication.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
