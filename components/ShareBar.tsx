'use client';

import { useState } from 'react';
import { IconCheck, IconFacebook, IconLink, IconLinkedIn, IconX } from './icons';

export default function ShareBar({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;

  const copy = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* dismissed */
    }
  };

  return (
    <aside className="share-rail" aria-label="Share this article">
      <span className="share-label">Share</span>
      <a className="share-btn" href={`https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X" title="Share on X">
        <IconX width={15} height={15} />
      </a>
      <a className="share-btn" href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn" title="Share on LinkedIn">
        <IconLinkedIn width={16} height={16} />
      </a>
      <a className="share-btn" href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" title="Share on Facebook">
        <IconFacebook width={16} height={16} />
      </a>
      <button type="button" className="share-btn" onClick={copy} aria-label="Copy link" title={copied ? 'Link copied' : 'Copy link'}>
        {copied ? <IconCheck width={16} height={16} /> : <IconLink width={16} height={16} />}
      </button>
    </aside>
  );
}
