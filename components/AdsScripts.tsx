'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Loads the AdSense library once and fills every rendered <ins> unit.
 * Re-runs on client-side navigation so newly rendered slots are filled too.
 */
export default function AdsScripts({ client, allowed }: { client: string; allowed: boolean }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!allowed || !client) return;

    const pushAll = () => {
      document.querySelectorAll<HTMLElement>('ins.adsbygoogle').forEach((unit) => {
        if (unit.getAttribute('data-adsbygoogle-status')) return;
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {
          /* AdSense throws when a unit is already filled — safe to ignore. */
        }
      });
    };

    let script = document.querySelector<HTMLScriptElement>('script[data-tp-adsense]');
    if (!script) {
      script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
      script.dataset.tpAdsense = '1';
      script.addEventListener('load', pushAll);
      document.head.appendChild(script);
    } else {
      pushAll();
    }
  }, [pathname, allowed, client]);

  return null;
}
