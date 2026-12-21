import { NextResponse } from 'next/server';
import { createComment, getArticleById } from '@/lib/data';

export async function POST(request: Request) {
  let payload: { articleId?: string; name?: string; email?: string; body?: string } = {};
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }

  const articleId = String(payload.articleId || '');
  const name = String(payload.name || '').trim().slice(0, 60);
  const email = String(payload.email || '').trim().slice(0, 120);
  const body = String(payload.body || '').trim().slice(0, 1500);

  if (!articleId || !name || body.length < 4) {
    return NextResponse.json({ ok: false, error: 'Please add your name and a comment.' }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ ok: false, error: 'That email address doesn’t look right.' }, { status: 400 });
  }
  // Lightweight spam guard: too many links is almost never a real comment.
  if ((body.match(/https?:\/\//gi) || []).length > 2) {
    return NextResponse.json({ ok: false, error: 'Comments with multiple links are held automatically. Please remove them.' }, { status: 400 });
  }

  const article = await getArticleById(articleId);
  if (!article || article.status !== 'published') {
    return NextResponse.json({ ok: false, error: 'This story is not open for comments.' }, { status: 404 });
  }

  const result = await createComment({ articleId, name, email, body });
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 500 });
  }
  return NextResponse.json({ ok: true, message: 'Thanks — your comment is awaiting moderation.' });
}
