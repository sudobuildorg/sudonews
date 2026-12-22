'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { saveSettings } from '@/lib/data';
import { AD_SLOTS } from '@/lib/ads';
import type { Region } from '@/lib/types';

const SITE_FIELDS = [
  'site_name',
  'site_tagline',
  'site_description',
  'logo_text',
  'contact_email',
  'footer_note',
  'website',
  'twitter',
  'linkedin',
  'facebook',
  'youtube',
  'tiktok',
  'github',
  'analytics_id',
  'newsletter_prompt',
] as const;

const LIMITS: Record<string, number> = {
  site_description: 500,
  newsletter_prompt: 240,
  footer_note: 400,
};

export async function saveSiteSettings(formData: FormData): Promise<void> {
  await requireAdmin();
  const values: Record<string, string> = {};
  for (const key of SITE_FIELDS) {
    values[key] = String(formData.get(key) || '').trim().slice(0, LIMITS[key] || 200);
  }
  if (!values.site_name) values.site_name = 'Sudonews';
  values.comments_enabled = formData.get('comments_enabled') === 'on' ? 'true' : 'false';

  const result = await saveSettings(values);
  revalidatePath('/', 'layout');
  redirect(`/admin/settings?${result.ok ? 'saved=1' : 'error=save'}`);
}

/**
 * Saves the AdSense configuration:
 *  - one publisher ID
 *  - per-region unit IDs (US / Europe / Global fallback)
 *  - test mode, master on/off, non-personalised fallback and GDPR mode
 */
export async function saveAdsSettings(formData: FormData): Promise<void> {
  await requireAdmin();

  const client = String(formData.get('client') || '').trim();
  if (client && !/^ca-pub-\d{10,20}$/.test(client)) {
    redirect('/admin/ads?error=client');
  }

  const gdprRaw = String(formData.get('gdpr_mode') || 'eu_only');
  const gdpr_mode = ['eu_only', 'all', 'off'].includes(gdprRaw) ? gdprRaw : 'eu_only';

  const slots: Record<Region, Record<string, string>> = { us: {}, eu: {}, row: {} };
  for (const region of ['us', 'eu', 'row'] as Region[]) {
    for (const slot of AD_SLOTS) {
      const digits = String(formData.get(`slot_${region}_${slot.key}`) || '').replace(/\D/g, '').slice(0, 20);
      if (digits) slots[region][slot.key] = digits;
    }
  }

  const config = {
    client,
    enabled: formData.get('enabled') === 'on',
    testMode: formData.get('testMode') === 'on',
    npaOnDeny: formData.get('npaOnDeny') === 'on',
    slots,
  };

  const result = await saveSettings({
    ads_config: JSON.stringify(config),
    adsense_client: client,
    adsense_enabled: String(config.enabled),
    adsense_test_mode: String(config.testMode),
    gdpr_mode,
  });

  revalidatePath('/', 'layout');
  redirect(`/admin/ads?${result.ok ? 'saved=1' : 'error=save'}`);
}
