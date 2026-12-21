import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

/** Keeps the reader on the site's single (Global) edition and returns to the current page. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const to = url.searchParams.get('to');
  const rawNext = url.searchParams.get('next') || '/';
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  // Only the Global edition is published; clear any legacy US/Europe override.
  if (to !== 'row') {
    const store = await cookies();
    store.set('tp_edition', 'row', {
      path: '/',
      maxAge: 0,
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
