import type { ReactNode } from 'react';
import Link from 'next/link';
import CookieSettingsLink from './CookieSettingsLink';
import { getCategories, getPages, getSettings } from '@/lib/data';
import { IconGlobe, IconBrandX, IconFacebook, IconYouTube, IconLinkedIn, IconTikTok } from './icons';

export default async function Footer() {
  const [settings, categories, pages] = await Promise.all([getSettings(), getCategories(), getPages()]);
  const year = new Date().getFullYear();
  // Trust pages come from the CMS; only fall back to built-in links when a page
  // with that slug is neither present nor shown in the footer.
  const companyLinks = pages
    .filter((p) => p.show_in_footer)
    .map((p) => ({ href: `/${p.slug}`, label: p.title, key: p.id }));
  const companyHrefs = new Set(companyLinks.map((item) => item.href));
  for (const fallback of [
    { href: '/editorial-policy', label: 'Editorial policy' },
    { href: '/advertise', label: 'Advertise' },
  ]) {
    if (!companyHrefs.has(fallback.href)) companyLinks.push({ ...fallback, key: fallback.href });
  }

  const socials = [
    settings.website && { href: settings.website, label: 'Sudobuild website', icon: <IconGlobe width={15} height={15} /> },
    settings.twitter && { href: settings.twitter, label: 'X', icon: <IconBrandX width={15} height={15} /> },
    settings.facebook && { href: settings.facebook, label: 'Facebook', icon: <IconFacebook width={16} height={16} /> },
    settings.youtube && { href: settings.youtube, label: 'YouTube', icon: <IconYouTube width={17} height={17} /> },
    settings.linkedin && { href: settings.linkedin, label: 'LinkedIn', icon: <IconLinkedIn width={16} height={16} /> },
    settings.tiktok && { href: settings.tiktok, label: 'TikTok', icon: <IconTikTok width={16} height={16} /> },
    settings.github && { href: settings.github, label: 'GitHub', icon: null },
  ].filter(Boolean) as Array<{ href: string; label: string; icon: ReactNode }>;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand" aria-label={`${settings.site_name} home`}>
              <img src="/sudonews-logo.png" alt={settings.logo_text || settings.site_name} className="brand-logo brand-logo--light" width={1200} height={187} decoding="async" />
              <img src="/sudonews-logo-dark.png" alt="" aria-hidden="true" className="brand-logo brand-logo--dark" width={1200} height={187} decoding="async" />
            </Link>
            <p>{settings.footer_note || settings.site_description}</p>
            {socials.length > 0 && (
              <div className="social">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                    {s.icon || s.label.slice(0, 2)}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="footer-title">Sections</div>
            <ul className="footer-list">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
              <li>
                <Link href="/latest">Latest news</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-title">Company</div>
            <ul className="footer-list">
              {companyLinks.map((item) => (
                <li key={item.key}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="footer-title">Editions</div>
            <ul className="footer-list">
              <li><a href="/api/edition?to=row&next=%2F">Global</a></li>
            </ul>
            <div className="footer-title" style={{ marginTop: 18 }}>Contact</div>
            <ul className="footer-list">
              <li><a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} {settings.site_name}. All rights reserved.</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <IconGlobe width={13} height={13} /> Serving readers in the United States &amp; Europe
          </span>
          <span className="footer-legal">
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/cookie-policy">Cookies</Link>
            <a href="/rss.xml">RSS</a>
            <CookieSettingsLink />
          </span>
        </div>
      </div>
    </footer>
  );
}
