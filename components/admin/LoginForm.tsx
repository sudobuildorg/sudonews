'use client';

import { useActionState } from 'react';
import { loginAction } from '@/lib/actions/auth';
import { SubmitButton } from './Buttons';

export default function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(loginAction, {} as { error?: string });

  return (
    <form action={formAction}>
      <input type="hidden" name="next" value={next} />
      {state?.error && (
        <div className="alert alert--error" role="alert">
          {state.error}
        </div>
      )}
      <div className="field">
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" required autoComplete="email" autoFocus placeholder="you@newsroom.com" />
      </div>
      <div className="field">
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" className="input" required autoComplete="current-password" placeholder="••••••••••" />
      </div>
      <SubmitButton className="btn btn--primary btn--block" pendingText="Signing in…">
        Sign in to the newsroom
      </SubmitButton>
      <p className="hint" style={{ marginTop: 14 }}>
        Access is limited to accounts created in Supabase Auth whose email is listed in <code>ADMIN_EMAILS</code>.
      </p>
    </form>
  );
}
