import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageForm from '@/components/admin/PageForm';
import { ConfirmSubmit } from '@/components/admin/Buttons';
import { Notice } from '@/components/admin/ui';
import { deletePage } from '@/lib/actions/taxonomy';
import { getPageBySlug, getPages } from '@/lib/data';

export const metadata: Metadata = { title: 'Edit page' };

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}

export default async function EditPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { saved, error } = await searchParams;
  const pages = await getPages();
  const page = pages.find((p) => p.id === id) || null;
  if (!page) notFound();
  // Warm the per-slug cache so the public page matches immediately after save.
  await getPageBySlug(page.slug);

  return (
    <>
      {saved && (
        <div style={{ padding: '16px 28px 0' }}>
          <Notice type="success">Page saved and live.</Notice>
        </div>
      )}
      {error === 'title' && (
        <div style={{ padding: '16px 28px 0' }}>
          <Notice type="error">A page title is required.</Notice>
        </div>
      )}

      <PageForm page={page} />

      <div className="admin-content" style={{ paddingTop: 0 }}>
        <div className="panel" style={{ borderColor: 'color-mix(in srgb, var(--accent) 30%, var(--line))' }}>
          <div className="panel-head">
            <div>
              <h2>Danger zone</h2>
              <p>Deleting a page removes it from the site immediately.</p>
            </div>
            <form action={deletePage}>
              <input type="hidden" name="id" value={page.id} />
              <ConfirmSubmit message={`Delete the “${page.title}” page permanently?`}>Delete page</ConfirmSubmit>
            </form>
          </div>
        </div>
        <p className="small muted">
          <Link href="/admin/pages">← Back to all pages</Link>
        </p>
      </div>
    </>
  );
}
