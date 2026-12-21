'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface NavItem {
  href: string;
  label: string;
  exact?: boolean;
}

export default function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <>
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href + '/'));
        return (
          <li key={item.href}>
            <Link href={item.href} className={cn('nav-link', active && 'is-active')}>
              {item.label}
            </Link>
          </li>
        );
      })}
    </>
  );
}
