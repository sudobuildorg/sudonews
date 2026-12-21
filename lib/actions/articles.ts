'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { adminClient } from '@/lib/supabase/admin';
import { parseTags, slugify } from '@/lib/utils';
import { cleanHtml } from '@/lib/sanitize';

const STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
type Status = (typeof STATUSES)[number];

function parseDate(value: FormDataEntryValue | null): string | null {
  const raw = String(value || '').trim();
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export async function saveArticle(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const client = adminClient();

  const id = String(formData.get('id') || '').trim();
  const backTo = id ? `/admin/articles/${id}` : '/admin/articles/new';

  const title = String(formData.get('title') || '').trim().slice(0, 220);
  if (!title) redirect(`${backTo}?error=title`);

  const rawStatus = String(formData.get('status') || 'draft');
  const status: Status = (STATUSES as readonly string[]).includes(rawStatus) ? (rawStatus as Status) : 'draft';

  // --- unique slug -------------------------------------------------------
  const baseSlug = slugify(String(formData.get('slug') || '').trim() || title);
  let slug = baseSlug;
  for (let n = 2; n < 100; n++) {
    const { data: existing } = await client.from('articles').select('id').eq('slug', slug).maybeSingle();
    if (!existing || existing.id === id) break;
    slug = `${baseSlug}-${n}`;
  }

  // --- publish date ------------------------------------------------------
  let publishedAt = parseDate(formData.get('published_at'));
  if (status === 'published' && !publishedAt) publishedAt = new Date().toISOString();
  if (status === 'scheduled' && !publishedAt) publishedAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  if (status === 'draft' || status === 'archived') {
    // keep whatever was scheduled/published before so un-publishing doesn't lose the date
    if (!publishedAt && id) {
      const { data: prev } = await client.from('articles').select('published_at').eq('id', id).maybeSingle();
      publishedAt = prev?.published_at ?? null;
    }
  }

  const content = cleanHtml(String(formData.get('content') || ''));
  const dek = String(formData.get('dek') || '').trim().slice(0, 400);
  // Slugify then de-duplicate so "Smoke Test, smoke-test" becomes one tag.
  const tags = Array.from(
    new Set(parseTags(String(formData.get('tags') || '')).map((t) => slugify(t)).filter(Boolean)),
  ).slice(0, 10);
  const categoryId = String(formData.get('category_id') || '').trim() || null;

  const record = {
    slug,
    title,
    dek,
    content,
    cover_image: String(formData.get('cover_image') || '').trim().slice(0, 1000),
    cover_credit: String(formData.get('cover_credit') || '').trim().slice(0, 200),
    category_id: categoryId,
    status,
    is_featured: formData.get('is_featured') === 'on',
    is_breaking: formData.get('is_breaking') === 'on',
    tags,
    seo_title: String(formData.get('seo_title') || '').trim().slice(0, 200),
    seo_description: String(formData.get('seo_description') || '').trim().slice(0, 320),
    published_at: publishedAt,
    updated_at: new Date().toISOString(),
  };

  let savedId = id;
  if (id) {
    const { error } = await client.from('articles').update(record).eq('id', id);
    if (error) redirect(`${backTo}?error=save`);
  } else {
    // New stories are bylined to the signed-in editor. Existing stories keep
    // whichever author they were first assigned to.
    const { data, error } = await client.from('articles').insert({ ...record, author_id: user.id }).select('id').single();
    if (error || !data) redirect('/admin/articles/new?error=save');
    savedId = data.id as string;
  }

  revalidatePath('/', 'layout');
  redirect(`/admin/articles/${savedId}?saved=1`);
}

export async function deleteArticle(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (id) {
    await adminClient().from('articles').delete().eq('id', id);
    revalidatePath('/', 'layout');
  }
  redirect('/admin/articles?deleted=1');
}

export async function toggleArticleFlag(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  const field = String(formData.get('field') || '');
  const next = formData.get('value') === '1';
  if (!id || !['is_featured', 'is_breaking'].includes(field)) redirect('/admin/articles');
  await adminClient().from('articles').update({ [field]: next, updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath('/', 'layout');
  redirect('/admin/articles');
}
