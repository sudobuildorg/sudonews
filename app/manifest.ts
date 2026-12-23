import type { MetadataRoute } from 'next';
import { getSettings } from '@/lib/data';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getSettings();
  return {
    name: `${settings.site_name} — ${settings.site_tagline}`,
    short_name: settings.site_name,
    description: settings.site_description,
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0a0e15',
    icons: [
      { src: '/icon.png', sizes: '96x96', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
