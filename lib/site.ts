import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { adsConfigFromSettings, adsDecision, mapCountryToRegion, regionFromLanguage, shouldShowConsentBanner, type ConsentState, type AdsConfig, type AdsDecision } from './ads';
import { getSettings } from './data';
import { regionInfo } from './regions';
import type { Region, RegionInfo, SiteSettings } from './types';

export const EDITION_COOKIE = 'tp_edition';
export const CONSENT_COOKIE = 'tp_consent';

export const getRegion = cache(async (): Promise<RegionInfo> => {
  const store = await cookies();
  const override = store.get(EDITION_COOKIE)?.value as Region | undefined;
  if (override === 'us' || override === 'eu' || override === 'row') return regionInfo(override);

  const h = await headers();
  const geo = h.get('x-vercel-ip-country') || h.get('cf-ipcountry') || h.get('x-country-code');
  const fromGeo = mapCountryToRegion(geo);
  if (fromGeo) return regionInfo(fromGeo);

  const fromLanguage = regionFromLanguage(h.get('accept-language'));
  return regionInfo(fromLanguage || 'row');
});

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
