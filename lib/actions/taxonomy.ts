'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { adminClient } from '@/lib/supabase/admin';
import { cleanHtml } from '@/lib/sanitize';
import { slugify } from '@/lib/utils';

/* ------------------------------- categories ------------------------------ */

export async function saveCategory(formData: FormData): Promise<void> {
  await requireAdmin();
  const client = adminClient();
  const id = String(formData.get('id') || '').trim();
  const name = String(formData.get('name') || '').trim().slice(0, 60);
  if (!name) redirect('/admin/categories?error=name');

  const base = slugify(String(formData.get('slug') || '') || name);
  let slug = base;
  for (let n = 2; n < 100; n++) {
    const { data: existing } = await client.from('categories').select('id').eq('slug', slug).maybeSingle();
    if (!existing || existing.id === id) break;
    slug = `${base}-${n}`;
  }

  const color = /^#[0-9a-fA-F]{6}$/.test(String(formData.get('color') || '')) ? String(formData.get('color')) : '#1d4ed8';
  const record = {
    name,
    slug,
    description: String(formData.get('description') || '').trim().slice(0, 300),
    color,
    sort_order: parseInt(String(formData.get('sort_order') || '0'), 10) || 0,
  };

  if (id) {
    await client.from('categories').update(record).eq('id', id);
  } else {
    await client.from('categories').insert(record);
  }
  revalidatePath('/', 'layout');
  redirect('/admin/categories?saved=1');
}

export async function deleteCategory(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (id) {
    // Stories keep existing; their category_id becomes NULL (ON DELETE SET NULL).
    await adminClient().from('categories').delete().eq('id', id);
    revalidatePath('/', 'layout');
  }
  redirect('/admin/categories?deleted=1');
}

/* ---------------------------------- pages -------------------------------- */

export async function savePage(formData: FormData): Promise<void> {
  await requireAdmin();
  const client = adminClient();
  const id = String(formData.get('id') || '').trim();
  const title = String(formData.get('title') || '').trim().slice(0, 160);
  if (!title) redirect(id ? `/admin/pages/${id}?error=title` : '/admin/pages?error=title');

  const base = slugify(String(formData.get('slug') || '') || title);
  let slug = base;
  for (let n = 2; n < 100; n++) {
    const { data: existing } = await client.from('pages').select('id').eq('slug', slug).maybeSingle();
    if (!existing || existing.id === id) break;
    slug = `${base}-${n}`;
  }

  const record = {
    title,
    slug,
    content: cleanHtml(String(formData.get('content') || '')),
    show_in_footer: formData.get('show_in_footer') === 'on',
    updated_at: new Date().toISOString(),
  };

  let savedId = id;
  if (id) {
    await client.from('pages').update(record).eq('id', id);
  } else {
    const { data } = await client.from('pages').insert(record).select('id').single();
    savedId = (data?.id as string) || '';
  }
  revalidatePath('/', 'layout');
  redirect(savedId ? `/admin/pages/${savedId}?saved=1` : '/admin/pages?saved=1');
}

export async function deletePage(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (id) {
    await adminClient().from('pages').delete().eq('id', id);
    revalidatePath('/', 'layout');
  }
  redirect('/admin/pages?deleted=1');
}
