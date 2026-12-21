import type { Region, RegionInfo } from './types';

export const REGION_INFO: Record<Region, Omit<RegionInfo, 'region'>> = {
  us: { label: 'United States', short: 'US', edition: 'US Edition' },
  eu: { label: 'Europe', short: 'EU', edition: 'Europe Edition' },
  row: { label: 'Global', short: 'Global', edition: 'Global Edition' },
};

export function regionInfo(region: Region): RegionInfo {
  return { region, ...REGION_INFO[region] };
}
