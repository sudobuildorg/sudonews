import { SubmitButton } from '@/components/admin/Buttons';
import { Notice, Topbar } from '@/components/admin/ui';
import { saveSiteSettings } from '@/lib/actions/settings';
import { getSettings } from '@/lib/data';
import { siteOrigin } from '@/lib/utils';

interface Props {
  searchParams: Promise<{ saved?: string; error?: string }>;
}

export default async function AdminSettingsPage({ searchParams }: Props) {
  const { saved, error } = await searchParams;
  const settings = await getSettings();

  return (
    <>
      <Topbar title="Site settings" />
      <div className="admin-content">
        {saved && <Notice type="success">Site settings saved.</Notice>}
        {error === 'save' && <Notice type="error">Settings could not be saved. Check your Supabase connection and try again.</Notice>}

        <form action={saveSiteSettings}>
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>Brand &amp; identity</h2>
                <p>Used in the masthead, page titles, search results and social cards.</p>
              </div>
            </div>
            <div className="panel-body">
              <div className="form-grid">
                <div className="form-row">
                  <label className="label" htmlFor="site_name">Site name</label>
                  <input id="site_name" name="site_name" className="input" defaultValue={settings.site_name} required maxLength={60} />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="logo_text">Logo alt text</label>
                  <input id="logo_text" name="logo_text" className="input" defaultValue={settings.logo_text} maxLength={40} placeholder={settings.site_name} />
                  <p className="hint">The masthead shows the logo files in <code>public/</code>; this text is used as their alt text.</p>
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="site_tagline">Tagline</label>
                  <input id="site_tagline" name="site_tagline" className="input" defaultValue={settings.site_tagline} maxLength={120} />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="contact_email">Newsroom contact email</label>
                  <input id="contact_email" name="contact_email" type="email" className="input" defaultValue={settings.contact_email} maxLength={120} placeholder="newsroom@yourdomain.com" />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="website">Company website</label>
                  <input id="website" name="website" type="url" className="input" defaultValue={settings.website} placeholder="https://sudobuild.org/" />
                </div>
                <div className="form-row full">
                  <label className="label" htmlFor="site_description">Site description</label>
                  <textarea id="site_description" name="site_description" className="textarea" style={{ minHeight: 76 }} defaultValue={settings.site_description} maxLength={500} />
                  <p className="hint">The default meta description for the homepage and the description in your RSS feed.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>Newsletter &amp; footer</h2>
                <p>Copy shown next to every newsletter sign-up form and in the site footer.</p>
              </div>
            </div>
            <div className="panel-body">
              <div className="form-row">
                <label className="label" htmlFor="newsletter_prompt">Newsletter prompt</label>
                <input id="newsletter_prompt" name="newsletter_prompt" className="input" defaultValue={settings.newsletter_prompt} maxLength={240} />
              </div>
              <div className="form-row">
                <label className="label" htmlFor="footer_note">Footer note</label>
                <textarea id="footer_note" name="footer_note" className="textarea" style={{ minHeight: 70 }} defaultValue={settings.footer_note} maxLength={400} placeholder="Optional: ownership, funding or editorial independence statement." />
                <p className="hint">Shown at the bottom of every page. A clear ownership/independence line helps with Google News and AdSense reviews.</p>
              </div>
              <label className="checkbox">
                <input type="checkbox" name="comments_enabled" defaultChecked={settings.comments_enabled !== 'false'} />
                <span><strong>Enable comments</strong><span>Readers can submit comments on published stories; comments appear after you approve them.</span></span>
              </label>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>Social &amp; analytics</h2>
                <p>Links appear in the footer and in Organization structured data. Analytics only loads after consent where required.</p>
              </div>
            </div>
            <div className="panel-body">
              <div className="form-grid">
                <div className="form-row">
                  <label className="label" htmlFor="twitter">X / Twitter URL</label>
                  <input id="twitter" name="twitter" type="url" className="input" defaultValue={settings.twitter} placeholder="https://x.com/yournewsroom" />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="facebook">Facebook URL</label>
                  <input id="facebook" name="facebook" type="url" className="input" defaultValue={settings.facebook} placeholder="https://www.facebook.com/…" />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="youtube">YouTube URL</label>
                  <input id="youtube" name="youtube" type="url" className="input" defaultValue={settings.youtube} placeholder="https://www.youtube.com/@…" />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="linkedin">LinkedIn URL</label>
                  <input id="linkedin" name="linkedin" type="url" className="input" defaultValue={settings.linkedin} placeholder="https://linkedin.com/company/…" />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="tiktok">TikTok URL</label>
                  <input id="tiktok" name="tiktok" type="url" className="input" defaultValue={settings.tiktok} placeholder="https://www.tiktok.com/@…" />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="github">GitHub URL</label>
                  <input id="github" name="github" type="url" className="input" defaultValue={settings.github} placeholder="https://github.com/…" />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="analytics_id">Google Analytics 4 measurement ID</label>
                  <input id="analytics_id" name="analytics_id" className="input" defaultValue={settings.analytics_id} placeholder="G-XXXXXXXXXX" spellCheck={false} />
                  <p className="hint">Optional. Leave empty to skip GA entirely (AdSense works without it).</p>
                </div>
              </div>
            </div>
            <div className="panel-body" style={{ borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <span className="small muted">Site URL: <code>{siteOrigin()}</code> — set <code>NEXT_PUBLIC_SITE_URL</code> in Vercel to your production domain.</span>
              <SubmitButton className="btn btn--primary">Save settings</SubmitButton>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
