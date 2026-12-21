'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconDollar, IconFileText, IconFolder, IconImage, IconLayout, IconMail, IconMessage, IconSettings, IconUsers,
} from '@/components/icons';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ width?: number; height?: number }>;
  exact?: boolean;
  count?: number;
}

const GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Newsroom',
    items: [
      { href: '/admin', label: 'Dashboard', icon: IconLayout, exact: true },
      { href: '/admin/articles', label: 'Stories', icon: IconFileText },
      { href: '/admin/categories', label: 'Sections', icon: IconFolder },
      { href: '/admin/pages', label: 'Pages', icon: IconFileText },
      { href: '/admin/media', label: 'Media', icon: IconImage },
      { href: '/admin/comments', label: 'Comments', icon: IconMessage },
    ],
  },
  {
    label: 'Audience & revenue',
    items: [
      { href: '/admin/subscribers', label: 'Subscribers', icon: IconMail },
      { href: '/admin/ads', label: 'Ads & AdSense', icon: IconDollar },
    ],
  },
  {
    label: 'Settings',
    items: [
      { href: '/admin/settings', label: 'Site settings', icon: IconSettings },
      { href: '/admin/team', label: 'Team', icon: IconUsers },
    ],
  },
];

export default function AdminNav({ pendingComments = 0 }: { pendingComments?: number }) {
  const pathname = usePathname() || '/admin';

  return (
    <nav className="admin-nav" aria-label="Admin">
      {GROUPS.map((group) => (
        <div key={group.label} style={{ display: 'contents' }}>
          <div className="admin-nav-group">{group.label}</div>
          {group.items.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={cn('admin-nav-link', active && 'is-active')}>
                <span className="icon"><Icon width={16} height={16} /></span>
                {item.label}
                {item.href === '/admin/comments' && pendingComments > 0 && <span className="count">{pendingComments}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
