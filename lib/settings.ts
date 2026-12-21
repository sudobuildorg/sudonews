import type { SiteSettings } from './types';

export const DEFAULT_SETTINGS: SiteSettings = {
  site_name: 'Sudonews',
  site_tagline: 'Technology, decoded.',
  site_description:
    'Sudonews covers the technology shaping the United States and Europe — AI, cybersecurity, startups, chips, gadgets and the policy behind them.',
  logo_text: 'Sudonews',
  contact_email: 'sudobuildorg@gmail.com',
  footer_note: '',
  twitter: '',
  linkedin: '',
  github: '',
  analytics_id: '',
  newsletter_prompt: 'The Morning Brief — one sharp tech briefing every weekday morning.',
  comments_enabled: 'true',
  adsense_enabled: 'true',
  adsense_client: '',
  adsense_test_mode: 'true',
  gdpr_mode: 'eu_only',
  ads_config: '',
};

/** Settings exposed to the browser. Nothing secret lives here. */
export type PublicSettings = Pick<
  SiteSettings,
  | 'site_name'
  | 'site_tagline'
  | 'site_description'
  | 'logo_text'
  | 'contact_email'
  | 'footer_note'
  | 'twitter'
  | 'linkedin'
  | 'github'
  | 'newsletter_prompt'
  | 'comments_enabled'
  | 'adsense_enabled'
  | 'adsense_client'
  | 'adsense_test_mode'
  | 'gdpr_mode'
  | 'ads_config'
  | 'analytics_id'
>;
