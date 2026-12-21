import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const ONE_EIGHTY_DAYS = 60 * 60 * 24 * 180;

/** Stores the visitor's consent choice (GDPR / CCPA) or clears it to re-open the banner. */
export async function POST(request: Request) {
  let choice: unknown = null;
  try {
    const body = await request.json();
    choice = body?.choice;
  } catch {
    choice = null;
  }

  const store = await cookies();
  const secure = process.env.NODE_ENV === 'production';

  if (choice === 'reset') {
    store.set('tp_consent', '', { path: '/', maxAge: 0, httpOnly: false, sameSite: 'lax', secure });
    return NextResponse.json({ ok: true, choice: 'unknown' });
  }

  const value = choice === 'granted' ? 'granted' : 'denied';
  store.set('tp_consent', value, {
    path: '/',
    maxAge: ONE_EIGHTY_DAYS,
    httpOnly: false,
    sameSite: 'lax',
    secure,
  });
  return NextResponse.json({ ok: true, choice: value });
}
