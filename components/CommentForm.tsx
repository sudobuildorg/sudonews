'use client';

import { useState, type FormEvent } from 'react';

export default function CommentForm({ articleId }: { articleId: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      articleId,
      name: String(data.get('name') || ''),
      email: String(data.get('email') || ''),
      body: String(data.get('body') || ''),
    };
    if (payload.body.trim().length < 4) {
      setState('error');
      setMessage('Please write a slightly longer comment.');
      return;
    }
    setState('loading');
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setState('ok');
        setMessage(json.message || 'Thanks — your comment is awaiting moderation.');
        form.reset();
      } else {
        setState('error');
        setMessage(json.error || 'Could not post your comment.');
      }
    } catch {
      setState('error');
      setMessage('Network error. Please try again.');
    }
  }

  return (
    <form className="comment-form" onSubmit={onSubmit}>
      <div className="form-grid">
        <div className="field">
          <label className="label" htmlFor="c-name">Name</label>
          <input id="c-name" name="name" className="input" required maxLength={60} autoComplete="name" />
        </div>
        <div className="field">
          <label className="label" htmlFor="c-email">Email (not published)</label>
          <input id="c-email" name="email" className="input" type="email" maxLength={120} autoComplete="email" />
        </div>
      </div>
      <div className="field">
        <label className="label" htmlFor="c-body">Join the discussion</label>
        <textarea id="c-body" name="body" className="textarea" required maxLength={1500} placeholder="Add a thoughtful comment…" />
      </div>
      <div className="row">
        <button className="btn btn--primary btn--sm" type="submit" disabled={state === 'loading'}>
          {state === 'loading' ? 'Posting…' : 'Post comment'}
        </button>
        <span className="small muted" role="status" aria-live="polite" style={state === 'error' ? { color: 'var(--accent)' } : undefined}>
          {state === 'ok' || state === 'error' ? message : 'Comments are moderated before publishing.'}
        </span>
      </div>
    </form>
  );
}
