import Link from 'next/link';
import EditionSwitcher from './EditionSwitcher';
import NavLinks, { type NavItem } from './NavLinks';
import ThemeToggle from './ThemeToggle';
import SearchBox from './SearchBox';
import { getCategories, getSettings } from '@/lib/data';
import { getRegion } from '@/lib/site';
import { IconGlobe } from './icons';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function todayLabel(): string {
  const d = new Date();
  return `${WEEKDAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export default async function Header() {
  const [settings, categories, region] = await Promise.all([getSettings(), getCategories(), getRegion()]);

  const items: NavItem[] = [
    { href: '/', label: 'Home', exact: true },
    ...categories.map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
    { href: '/latest', label: 'Latest' },
  ];

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar-inner">
          <span className="topbar-date">{todayLabel()}</span>
          <div className="topbar-links">
            <span className="topbar-edition" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginRight: 4 }}>
              <IconGlobe width={13} height={13} /> {region.edition}
            </span>
            <EditionSwitcher current={region.region} />
            <ThemeToggle />
          </div>
        </div>
      </div>

      <div className="container masthead">
        <Link href="/" className="brand" aria-label={`${settings.site_name} home`}>
          <img src="/sudonews-logo.png" alt={settings.logo_text || settings.site_name} className="brand-logo brand-logo--light" width={1200} height={187} decoding="async" />
          <img src="/sudonews-logo-dark.png" alt="" aria-hidden="true" className="brand-logo brand-logo--dark" width={1200} height={187} decoding="async" />
          <span className="brand-tagline">{settings.site_tagline}</span>
        </Link>
        <div className="header-actions">
          <SearchBox />
          <Link href="/#newsletter" className="btn btn--primary btn--sm btn--subscribe">
            Subscribe
          </Link>
        </div>
      </div>

      <nav className="nav" aria-label="Sections">
        <div className="container nav-inner">
          <ul className="nav-list">
            <NavLinks items={items} />
          </ul>
        </div>
      </nav>
    </header>
  );
}
