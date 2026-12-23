import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="container section">
      <div className="empty" style={{ padding: '80px 24px' }}>
        <div className="brand-mark" style={{ fontSize: 72, marginBottom: 8 }}>
          4<span>0</span>4
        </div>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>We couldn’t find that page</h1>
        <p>The story may have moved, or the link is out of date.</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 18 }}>
          <Link href="/" className="btn btn--primary">Back to the front page</Link>
          <Link href="/latest" className="btn btn--outline">Latest news</Link>
        </div>
      </div>
    </div>
  );
}
