import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ArticleForm from '@/components/admin/ArticleForm';
import { ConfirmSubmit } from '@/components/admin/Buttons';
import { Notice } from '@/components/admin/ui';
import { deleteArticle } from '@/lib/actions/articles';
import { getArticleById, getCategories } from '@/lib/data';

export const metadata: Metadata = { title: 'Edit story' };

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}

export default async function EditArticlePage({ params, searchParams }: Props) {
  const { id } = await params;
  const { saved, error } = await searchParams;
  const [article, categories] = await Promise.all([getArticleById(id), getCategories()]);
  if (!article) notFound();

  return (
    <>
      {saved && (
        <div style={{ padding: '16px 28px 0' }}>
          <Notice type="success">Story saved{article.status === 'published' ? ' and live on the site' : ''}.</Notice>
        </div>
      )}
      {error === 'title' && (
        <div style={{ padding: '16px 28px 0' }}>
          <Notice type="error">A headline is required to save a story.</Notice>
        </div>
      )}
      {error === 'save' && (
        <div style={{ padding: '16px 28px 0' }}>
          <Notice type="error">The story could not be saved. Please try again.</Notice>
        </div>
      )}

      <ArticleForm article={article} categories={categories} />

      <div className="admin-content" style={{ paddingTop: 0 }}>
        <div className="panel" style={{ borderColor: 'color-mix(in srgb, var(--accent) 30%, var(--line))' }}>
          <div className="panel-head">
            <div>
              <h2>Danger zone</h2>
              <p>Deleting a story also removes its comments. This cannot be undone.</p>
            </div>
            <form action={deleteArticle}>
              <input type="hidden" name="id" value={article.id} />
              <ConfirmSubmit message={`Delete “${article.title}” permanently?`}>Delete story</ConfirmSubmit>
            </form>
          </div>
        </div>
        <p className="small muted">
          <Link href="/admin/articles">← Back to all stories</Link>
        </p>
      </div>
    </>
  );
}
