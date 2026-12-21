'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container section">
      <div className="empty" style={{ padding: '80px 24px' }}>
        <h3>Something went wrong</h3>
        <p>This page hit an unexpected error. It’s usually temporary — try again.</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 18 }}>
          <button type="button" onClick={reset} className="btn btn--primary">Try again</button>
          <a href="/" className="btn btn--outline">Back to homepage</a>
        </div>
      </div>
    </div>
  );
}
