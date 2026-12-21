'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { IconCheck } from './icons';

export default function ConsentBanner({ regionLabel }: { regionLabel: string }) {
  const router = useRouter();
  const [visible, setVisible] = useState(true);
  const [detail, setDetail] = useState(false);
  const [ads, setAds] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [pending, startTransition] = useTransition();

  if (!visible) return null;

  const save = (choice: 'granted' | 'denied') => {
    startTransition(async () => {
      await fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice }),
      });
      setVisible(false);
      router.refresh();
    });
  };

  const saveCustom = () => {
    // Only advertising consent unlocks ad units; analytics is tracked separately.
    save(ads ? 'granted' : 'denied');
  };

  return (
    <div className="consent" role="dialog" aria-label="Privacy and cookie choices">
      <div className="consent-card">
        <div className="consent-title">
          <IconCheck width={16} height={16} /> Your privacy choices
        </div>
        <p className="consent-text">
          We and our partners use cookies to measure traffic and to show advertising that keeps
          Sudonews free. You are browsing the <strong>{regionLabel}</strong> edition. You can accept
          everything, keep only what is strictly necessary, or fine-tune your choice. Read our{' '}
          <a href="/cookie-policy">Cookie Policy</a> and <a href="/privacy-policy">Privacy Policy</a>.
        </p>

        {detail && (
          <div className="consent-detail">
            <label className="consent-toggle">
              <input type="checkbox" checked disabled />
              <span>
                <strong>Strictly necessary</strong>
                <span>Session, security and your region/consent preferences. Always on.</span>
              </span>
            </label>
            <label className="consent-toggle">
              <input type="checkbox" checked={ads} onChange={(e) => setAds(e.target.checked)} />
              <span>
                <strong>Advertising</strong>
                <span>Personalised ads from Google AdSense, including measurement.</span>
              </span>
            </label>
            <label className="consent-toggle">
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
              <span>
                <strong>Analytics</strong>
                <span>Aggregated audience measurement to understand what to cover.</span>
              </span>
            </label>
          </div>
        )}

        <div className="consent-actions">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => save('granted')} disabled={pending}>
            Accept all
          </button>
          <button type="button" className="btn btn--outline btn--sm" onClick={() => save('denied')} disabled={pending}>
            Necessary only
          </button>
          {detail ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={saveCustom} disabled={pending}>
              Save my choices
            </button>
          ) : (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDetail(true)}>
              Manage
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
