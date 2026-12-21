import type { Metadata } from 'next';
import ArticleForm from '@/components/admin/ArticleForm';
import { Notice } from '@/components/admin/ui';
import { getCategories } from '@/lib/data';

export const metadata: Metadata = { title: 'New story' };

export default async function NewArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = await getCategories();

  return (
    <>
      {error === 'title' && (
        <div style={{ padding: '16px 28px 0' }}>
          <Notice type="error">A headline is required to save a story.</Notice>
        </div>
      )}
      {error === 'save' && (
        <div style={{ padding: '16px 28px 0' }}>
          <Notice type="error">The story could not be saved. Check your Supabase connection and try again.</Notice>
        </div>
      )}
      <ArticleForm article={null} categories={categories} />
    </>
  );
}
