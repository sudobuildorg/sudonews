'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

export default function CookieSettingsLink() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const reopen = () => {
    startTransition(async () => {
      await fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice: 'reset' }),
      });
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={reopen}
      disabled={pending}
      style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', font: 'inherit', color: 'inherit' }}
    >
      Cookie settings
    </button>
  );
}
