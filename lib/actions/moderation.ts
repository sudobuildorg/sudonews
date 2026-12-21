'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { adminClient, MEDIA_BUCKET } from '@/lib/supabase/admin';

/* ------------------------------- comments -------------------------------- */

export async function setCommentStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  const status = String(formData.get('status') || '');
  if (id && ['pending', 'approved', 'spam'].includes(status)) {
    await adminClient().from('comments').update({ status }).eq('id', id);
    revalidatePath('/', 'layout');
  }
  redirect(`/admin/comments?tab=${status === 'approved' ? 'approved' : status === 'spam' ? 'spam' : 'pending'}`);
}

export async function deleteComment(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (id) {
    await adminClient().from('comments').delete().eq('id', id);
    revalidatePath('/', 'layout');
  }
  redirect('/admin/comments?deleted=1');
}

/* ------------------------------ subscribers ------------------------------ */

export async function deleteSubscriber(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (id) await adminClient().from('subscribers').delete().eq('id', id);
  redirect('/admin/subscribers?deleted=1');
}

/* --------------------------------- team ---------------------------------- */

export async function updateProfile(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  const name = String(formData.get('name') || '').trim().slice(0, 80);
  const roleRaw = String(formData.get('role') || 'editor');
  const role = ['admin', 'editor'].includes(roleRaw) ? roleRaw : 'editor';
  const bio = String(formData.get('bio') || '').trim().slice(0, 500);
  const avatar = String(formData.get('avatar_url') || '').trim().slice(0, 500);
  if (id && name) {
    await adminClient().from('profiles').update({ name, role, bio, avatar_url: avatar || null }).eq('id', id);
    revalidatePath('/', 'layout');
  }
  redirect('/admin/team?saved=1');
}

/* --------------------------------- media --------------------------------- */

export async function deleteMedia(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (id) {
    const client = adminClient();
    const { data: row } = await client.from('media').select('path').eq('id', id).maybeSingle();
    if (row?.path) {
      await client.storage.from(MEDIA_BUCKET).remove([row.path]);
    }
    await client.from('media').delete().eq('id', id);
  }
  redirect('/admin/media?deleted=1');
}
