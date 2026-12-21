'use client';

import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { Region } from '@/lib/types';

const OPTIONS: Array<{ value: Region; label: string; title: string }> = [
  { value: 'us', label: 'US', title: 'United States edition' },
  { value: 'eu', label: 'Europe', title: 'Europe edition' },
  { value: 'row', label: 'Global', title: 'Global edition' },
];

export default function EditionSwitcher({ current }: { current: Region }) {
  const pathname = usePathname() || '/';
  return (
    <div className="edition" role="group" aria-label="Edition">
      {OPTIONS.map((opt) => (
        <a
          key={opt.value}
          href={`/api/edition?to=${opt.value}&next=${encodeURIComponent(pathname)}`}
          className={cn('edition-link', current === opt.value && 'is-active')}
          title={opt.title}
          aria-current={current === opt.value ? 'true' : undefined}
        >
          {opt.label}
        </a>
      ))}
    </div>
  );
}
