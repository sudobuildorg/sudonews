import Link from 'next/link';
import Editor from './Editor';
import { SubmitButton } from './Buttons';
import { savePage } from '@/lib/actions/taxonomy';
import type { SitePage } from '@/lib/types';

export default function PageForm({ page }: { page: SitePage | null }) {
  const isNew = !page;

  return (
    <form action={savePage}>
      {page && <input type="hidden" name="id" value={page.id} />}

      <div className="admin-topbar">
        <h1>{isNew ? 'New page' : `Edit page`}</h1>
        <div className="row">
          {page && (
            <Link href={`/${page.slug}`} target="_blank" className="btn btn--ghost btn--sm">
              View page ↗
            </Link>
          )}
          <Link href="/admin/pages" className="btn btn--ghost btn--sm">Back to pages</Link>
          <SubmitButton className="btn btn--primary btn--sm">Save page</SubmitButton>
        </div>
      </div>

      <div className="admin-content">
        <div className="article-form">
          <div>
            <div className="panel">
              <div className="panel-body">
                <div className="form-row">
                  <label className="label" htmlFor="title">Page title</label>
                  <input id="title" name="title" className="input title-input" defaultValue={page?.title || ''} required maxLength={160} placeholder="e.g. Privacy Policy" />
                </div>
                <div className="form-row" style={{ marginBottom: 0 }}>
                  <label className="label" htmlFor="slug">URL slug</label>
                  <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                    <span className="muted small">/</span>
                    <input id="slug" name="slug" className="input" defaultValue={page?.slug || ''} maxLength={80} placeholder="auto-generated-from-title" />
                  </div>
                  <p className="hint">Keep it clean and lowercase — e.g. <code>privacy-policy</code>, <code>about</code>, <code>cookie-policy</code>. These pages are what AdSense reviewers look for.</p>
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <div>
                  <h2>Page content</h2>
                  <p>Static editorial content rendered at the top level of the site.</p>
                </div>
              </div>
              <div className="panel-body">
                <Editor name="content" initialHtml={page?.content || ''} placeholder="Write the page content…" />
              </div>
            </div>
          </div>

          <div className="article-side">
            <div className="panel">
              <div className="panel-head"><h2>Visibility</h2></div>
              <div className="panel-body">
                <label className="checkbox">
                  <input type="checkbox" name="show_in_footer" defaultChecked={page ? page.show_in_footer : true} />
                  <span><strong>Link in footer</strong><span>Show this page under “Company” in the site footer.</span></span>
                </label>
                <div className="btn-row" style={{ marginTop: 12 }}>
                  <SubmitButton className="btn btn--primary btn--sm btn--block">Save page</SubmitButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
