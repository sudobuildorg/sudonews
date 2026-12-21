import type { AdSlotDef, Region, SiteSettings } from './types';

/**
 * Ad inventory. `minHeight` reserves the exact space so the page never shifts
 * when a unit fills — this protects CLS / Core Web Vitals, which AdSense and
 * Google News both care about.
 */
export const AD_SLOTS: AdSlotDef[] = [
  { key: 'top-leaderboard', label: 'Top leaderboard', size: '970×90', format: 'horizontal', minHeight: 90, placements: 'Every page · above the fold' },
  { key: 'in-article-1', label: 'In-article #1', size: 'Responsive', format: 'fluid', minHeight: 250, placements: 'Article · after 2nd paragraph' },
  { key: 'in-article-2', label: 'In-article #2', size: 'Responsive', format: 'fluid', minHeight: 250, placements: 'Article · after 5th paragraph' },
  { key: 'home-mid', label: 'Homepage mid', size: '970×250', format: 'horizontal', minHeight: 250, placements: 'Home · between story rails' },
  { key: 'home-native', label: 'Homepage native grid', size: 'Native', format: 'autorelaxed', minHeight: 220, placements: 'Home · latest news grid' },
  { key: 'sidebar-top', label: 'Sidebar top', size: '300×250', format: 'rectangle', minHeight: 250, placements: 'Article + archive sidebar' },
  { key: 'sidebar-sticky', label: 'Sidebar sticky', size: '300×600', format: 'vertical', minHeight: 600, placements: 'Article sidebar · sticky' },
  { key: 'feed-inline', label: 'Feed inline', size: '728×90', format: 'horizontal', minHeight: 90, placements: 'Category / latest feed · every 6 stories' },
  { key: 'footer-leaderboard', label: 'Footer leaderboard', size: '970×90', format: 'horizontal', minHeight: 90, placements: 'Every page · above footer' },
  { key: 'mobile-anchor', label: 'Mobile anchor', size: '320×100', format: 'horizontal', minHeight: 100, placements: 'Mobile only · sticky bottom' },
];

export const AD_SLOT_MAP: Record<string, AdSlotDef> = Object.fromEntries(
  AD_SLOTS.map((slot) => [slot.key, slot]),
);

export interface AdsConfig {
  client: string;
  enabled: boolean;
  testMode: boolean;
  npaOnDeny: boolean;
  slots: Record<Region, Record<string, string>>;
}

export const DEFAULT_ADS_CONFIG: AdsConfig = {
  client: '',
  enabled: true,
  testMode: true,
  npaOnDeny: true,
  slots: { us: {}, eu: {}, row: {} },
};

export function parseAdsConfig(
  raw?: string | null,
  fallback?: Partial<Pick<AdsConfig, 'client' | 'enabled' | 'testMode'>>,
): AdsConfig {
  let parsed: Partial<AdsConfig> = {};
  if (raw) {
    try {
      parsed = JSON.parse(raw) as Partial<AdsConfig>;
    } catch {
      parsed = {};
    }
  }
  const slots = (parsed.slots || {}) as Partial<AdsConfig['slots']>;
  return {
    client: String(parsed.client ?? fallback?.client ?? '').trim(),
    enabled: parsed.enabled ?? fallback?.enabled ?? DEFAULT_ADS_CONFIG.enabled,
    testMode: parsed.testMode ?? fallback?.testMode ?? DEFAULT_ADS_CONFIG.testMode,
    npaOnDeny: parsed.npaOnDeny ?? true,
    slots: { us: slots.us || {}, eu: slots.eu || {}, row: slots.row || {} },
  };
}

export function adsConfigFromSettings(settings: SiteSettings): AdsConfig {
  return parseAdsConfig(settings.ads_config, {
    client: settings.adsense_client,
    enabled: settings.adsense_enabled !== 'false',
    testMode: settings.adsense_test_mode === 'true',
  });
}

/** Resolve a unit ID: exact region first, then the global fallback. */
export function slotIdFor(cfg: AdsConfig, region: Region, key: string): string {
  const exact = cfg.slots[region]?.[key];
  if (exact) return String(exact).trim();
  return String(cfg.slots.row?.[key] || '').trim();
}

export type ConsentState = 'granted' | 'denied' | 'unknown';

export interface AdsDecision {
  allowed: boolean;
  personalized: boolean;
  reason: 'disabled' | 'no-consent-required' | 'consented' | 'denied' | 'pending-consent';
}

/**
 * GDPR mode:
 *  - `off`      → ads always allowed
 *  - `eu_only`  → EU visitors must consent (default)
 *  - `all`      → every visitor must consent
 */
export function adsDecision(
  region: Region,
  consent: ConsentState,
  settings: Pick<SiteSettings, 'adsense_enabled' | 'gdpr_mode'>,
  enabled: boolean = settings.adsense_enabled !== 'false',
): AdsDecision {
  if (!enabled) {
    return { allowed: false, personalized: false, reason: 'disabled' };
  }
  const mode = settings.gdpr_mode || 'eu_only';
  const needsConsent = mode === 'all' || (mode === 'eu_only' && region === 'eu');
  if (!needsConsent) return { allowed: true, personalized: true, reason: 'no-consent-required' };
  if (consent === 'granted') return { allowed: true, personalized: true, reason: 'consented' };
  if (consent === 'denied') return { allowed: false, personalized: false, reason: 'denied' };
  return { allowed: false, personalized: false, reason: 'pending-consent' };
}

export function shouldShowConsentBanner(
  region: Region,
  consent: ConsentState,
  settings: Pick<SiteSettings, 'gdpr_mode'>,
): boolean {
  const mode = settings.gdpr_mode || 'eu_only';
  if (mode === 'off' || consent !== 'unknown') return false;
  if (mode === 'all') return true;
  return region === 'eu';
}

export const EU_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
  'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
]);

export function mapCountryToRegion(country?: string | null): Region | null {
  const code = String(country || '').trim().toUpperCase();
  if (!code || code.length !== 2) return null;
  if (code === 'US') return 'us';
  if (EU_COUNTRIES.has(code)) return 'eu';
  return 'row';
}

export function regionFromLanguage(header?: string | null): Region | null {
  const langs = String(header || '').toLowerCase().split(',').map((part) => part.split(';')[0].trim());
  for (const lang of langs) {
    if (/^en[-_]us$/.test(lang)) return 'us';
    if (/^en[-_](gb|ie|mt)$/.test(lang)) return 'eu';
    if (/^(de|fr|es|it|nl|pl|pt|sv|da|fi|nb|no|cs|sk|hu|ro|bg|el|hr|sl|et|lv|lt|ga)([-_]|$)/.test(lang)) return 'eu';
    if (/^en([-_]|$)/.test(lang)) return 'row';
  }
  return null;
}
