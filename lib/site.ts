import { cache } from 'react';
import { cookies } from 'next/headers';
import { adsConfigFromSettings, adsDecision, shouldShowConsentBanner, type ConsentState, type AdsConfig, type AdsDecision } from './ads';
import { getSettings } from './data';
import { regionInfo } from './regions';
import type { Region, RegionInfo, SiteSettings } from './types';

export const EDITION_COOKIE = 'tp_edition';
export const CONSENT_COOKIE = 'tp_consent';

// Sudonews publishes a single Global edition. To bring back US / Europe
// auto-detection and the switcher, restore the cookie → geo → Accept-Language
// logic here and re-add the options in components/EditionSwitcher.tsx.
export const EDITION: Region = 'row';

export const getRegion = cache(async (): Promise<RegionInfo> => regionInfo(EDITION));

export const getConsent = cache(async (): Promise<ConsentState> => {
  const store = await cookies();
  const raw = String(store.get(CONSENT_COOKIE)?.value || '').toLowerCase();
  if (raw === 'granted' || raw === 'denied') return raw;
  return 'unknown';
});

export interface AdContext {
  region: RegionInfo;
  consent: ConsentState;
  settings: SiteSettings;
  config: AdsConfig;
  decision: AdsDecision;
  showBanner: boolean;
}

export const getAdContext = cache(async (): Promise<AdContext> => {
  const [region, consent, settings] = await Promise.all([getRegion(), getConsent(), getSettings()]);
  const config = adsConfigFromSettings(settings);
  return {
    region,
    consent,
    settings,
    config,
    decision: adsDecision(region.region, consent, settings, config.enabled),
    showBanner: shouldShowConsentBanner(region.region, consent, settings),
  };
});
