'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getAdminUser } from '@/lib/auth';

export async function loginAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const rawNext = String(formData.get('next') || '/admin');
  const next = rawNext.startsWith('/admin') && !rawNext.startsWith('//') ? rawNext : '/admin';

  if (!email || !password) return { error: 'Enter your email and password.' };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return {
      error: error.message.toLowerCase().includes('invalid')
        ? 'Those credentials did not match our records.'
        : 'Could not sign in right now. Please try again.',
    };
  }

  const admin = await getAdminUser();
  if (!admin) {
    await supabase.auth.signOut();
    return { error: 'This account is not on the newsroom allowlist. Ask an owner to add its email to ADMIN_EMAILS.' };
  }

  revalidatePath('/admin', 'layout');
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  revalidatePath('/admin', 'layout');
  redirect('/admin/login');
}
