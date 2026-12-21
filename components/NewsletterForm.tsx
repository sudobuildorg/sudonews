'use client';

import { useState, type FormEvent } from 'react';
import { IconArrowRight, IconCheck } from './icons';

type State = 'idle' | 'loading' | 'ok' | 'error';

export default function NewsletterForm({ source = 'site' }: { source?: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<State>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'loading') return;
    setState('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setState('ok');
        setMessage(data.message || 'You are on the list.');
        setEmail('');
      } else {
        setState('error');
        setMessage(data.error || 'Please enter a valid email address.');
      }
    } catch {
      setState('error');
      setMessage('Network error. Please try again.');
    }
  }

  return (
    <form className="newsletter-form" onSubmit={onSubmit} noValidate>
      <label className="sr-only" htmlFor={`nl-${source}`}>Email address</label>
      <input
        id={`nl-${source}`}
        className="input"
        type="email"
        name="email"
        placeholder="you@example.com"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (state === 'error') setState('idle');
        }}
      />
      <button className="btn btn--primary btn--block" type="submit" disabled={state === 'loading'}>
        {state === 'loading' ? 'Subscribing…' : state === 'ok' ? (<><IconCheck width={15} height={15} /> Subscribed</>) : (<>Subscribe free <IconArrowRight width={15} height={15} /></>)}
      </button>
      <p className="form-note" role="status" aria-live="polite">
        {state === 'error' || state === 'ok' ? message : 'No spam. Unsubscribe anytime.'}
      </p>
    </form>
  );
}
