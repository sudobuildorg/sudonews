import { NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/auth';
import { adminClient, isSupabaseConfigured, MEDIA_BUCKET } from '@/lib/supabase/admin';

const MAX_BYTES = 6 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml'];

/** Admin-only image upload → Supabase Storage bucket + media table row. */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: 'Supabase is not configured.' }, { status: 503 });
  }
  const user = await getAdminUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized.' }, { status: 401 });
  }

  let form: FormData | null = null;
  try {
    form = await request.formData();
  } catch {
    form = null;
  }
  const file = form?.get('file');
  if (!form || !file || typeof file === 'string') {
    return NextResponse.json({ ok: false, error: 'No file was uploaded.' }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ ok: false, error: 'Only JPG, PNG, WebP, GIF, AVIF or SVG images are allowed.' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, error: 'Image is larger than 6 MB.' }, { status: 400 });
  }

  const ext = (file.name.split('.').pop() || file.type.split('/')[1] || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const base = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'image';
  const path = `${new Date().getUTCFullYear()}/${crypto.randomUUID().slice(0, 8)}-${base}.${ext}`;
  const alt = String(form.get('alt') || '').slice(0, 160);

  const client = adminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await client.storage.from(MEDIA_BUCKET).upload(path, buffer, {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (uploadError) {
    return NextResponse.json(
      { ok: false, error: `Storage upload failed: ${uploadError.message}. Is the "${MEDIA_BUCKET}" bucket created by the migration?` },
      { status: 500 },
    );
  }

  const { data: publicData } = client.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  const url = publicData.publicUrl;

  const { data: row, error: dbError } = await client
    .from('media')
    .insert({ filename: file.name.slice(0, 160), path, url, mime: file.type, size: file.size, alt })
    .select()
    .single();

  return NextResponse.json({
    ok: true,
    url,
    item: row || { filename: file.name, path, url, mime: file.type, size: file.size, alt },
    warning: dbError ? 'Image uploaded, but the media library record could not be saved.' : undefined,
  });
}
