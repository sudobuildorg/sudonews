import type { SiteSettings } from './types';

export const DEFAULT_SETTINGS: SiteSettings = {
  site_name: 'Sudonews',
  site_tagline: 'Technology, decoded.',
  site_description:
    'Sudonews covers the technology shaping the United States and Europe — AI, cybersecurity, startups, chips, gadgets and the policy behind them.',
  logo_text: 'Sudonews',
  contact_email: 'contact@sudobuild.org',
  footer_note: '',
  website: 'https://sudobuild.org/',
  twitter: 'https://x.com/sudobuildorg',
  linkedin: 'https://www.linkedin.com/company/sudobuild/',
  facebook: 'https://www.facebook.com/sudobuild',
  youtube: 'https://www.youtube.com/@sudobuildorg',
  tiktok: 'https://www.tiktok.com/@sudobuildorg',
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
  | 'website'
  | 'twitter'
  | 'linkedin'
  | 'facebook'
  | 'youtube'
  | 'tiktok'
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
