import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from './supabase/server';
import { adminClient, isSupabaseConfigured } from './supabase/admin';
import type { Author } from './types';

export interface AdminUser extends Author {
  email: string;
  avatar_url: string | null;
}

export function adminEmails(): string[] {
  return String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export async function getSessionUser() {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase.auth.getUser();
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function getAdminUser(): Promise<AdminUser | null> {
  const user = await getSessionUser();
  if (!user?.email) return null;

  let profile: { name?: string; bio?: string; role?: string; avatar_url?: string | null } | null = null;
  try {
    const { data } = await adminClient()
      .from('profiles')
      .select('name,bio,role,avatar_url')
      .eq('id', user.id)
      .maybeSingle();
    profile = data;
  } catch {
    profile = null;
  }

  const allowlist = adminEmails();
  const emailAllowed = allowlist.length > 0 && allowlist.includes(user.email.toLowerCase());
  const roleAllowed = profile?.role === 'admin';
  if (!emailAllowed && !roleAllowed) return null;

  return {
    id: user.id,
    email: user.email,
    name: profile?.name || user.email.split('@')[0],
    bio: profile?.bio || '',
    role: profile?.role || 'admin',
    avatar_url: profile?.avatar_url || null,
  };
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) redirect('/admin/login');
  return user;
}
