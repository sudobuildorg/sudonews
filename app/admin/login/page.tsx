import type { Metadata } from 'next';
import '../admin.css';
import LoginForm from '@/components/admin/LoginForm';

export const metadata: Metadata = {
  title: 'Newsroom sign in',
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin';

  return (
    <div className="login-shell">
      <div className="login-art">
        <div className="login-art-logo">
          <img src="/sudonews-logo-dark.png" alt="Sudonews" width={1200} height={187} />
        </div>
        <div>
          <h2>The newsroom, behind the headlines.</h2>
          <p style={{ marginTop: 16 }}>
            Publish stories, manage sections, tune your region-aware AdSense inventory and watch your
            audience across the United States and Europe.
          </p>
        </div>
        <p style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Newsroom CMS · Admin</p>
      </div>

      <div className="login-form-wrap">
        <div className="login-form">
          <h1>Welcome back</h1>
          <p>Sign in with your Sudonews editor account.</p>
          <LoginForm next={safeNext} />
        </div>
      </div>
    </div>
  );
}
