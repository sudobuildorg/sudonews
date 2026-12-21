import { adsConfigFromSettings } from '@/lib/ads';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

/**
 * Authorized Digital Sellers file for AdSense.
 * Google's certification authority ID for AdSense is f08c47fec0942fa0.
 */
export async function GET() {
  const settings = await getSettings();
  const cfg = adsConfigFromSettings(settings);
  const publisher = cfg.client.replace(/^ca-/, '').trim();
  const body = /^pub-\d{10,}$/.test(publisher)
    ? `google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`
    : `# Add your AdSense publisher ID in Admin → AdSense to generate ads.txt automatically.\n# Expected format:\n# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
