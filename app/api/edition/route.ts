import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

/** Switches the reader's edition (US / Europe / Global) and returns to the current page. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const to = url.searchParams.get('to');
  const rawNext = url.searchParams.get('next') || '/';
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  if (to === 'us' || to === 'eu' || to === 'row') {
    const store = await cookies();
    store.set('tp_edition', to, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
