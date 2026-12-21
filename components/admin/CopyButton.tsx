'use client';

import { useState } from 'react';

export default function CopyButton({ value, label = 'Copy URL' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement('textarea');
      area.value = value;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button type="button" className="btn btn--ghost btn--sm" onClick={copy}>
      {copied ? 'Copied!' : label}
    </button>
  );
}
