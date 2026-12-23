import type { Metadata, Viewport } from 'next';
import { Inter, Newsreader } from 'next/font/google';
import './globals.css';
import SetupNotice from '@/components/SetupNotice';
import { getSettings } from '@/lib/data';
import { DEFAULT_OG_IMAGE, socialHandle } from '@/lib/seo';
import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { siteOrigin } from '@/lib/utils';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  display: 'swap',
  style: ['normal', 'italic'],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const origin = siteOrigin();
  const brandTitle = `${settings.site_name} — ${settings.site_tagline}`;
  const handle = socialHandle(settings.twitter);
  return {
    metadataBase: new URL(origin),
    title: {
      default: brandTitle,
      template: `%s · ${settings.site_name}`,
    },
    description: settings.site_description,
    applicationName: settings.site_name,
    alternates: {
      types: { 'application/rss+xml': `${origin}/rss.xml` },
    },
    openGraph: {
      type: 'website',
      siteName: settings.site_name,
      title: brandTitle,
      description: settings.site_description,
      url: `${origin}/`,
      locale: 'en_US',
      images: [{ ...DEFAULT_OG_IMAGE, url: `${origin}${DEFAULT_OG_IMAGE.url}` }],
    },
    twitter: {
      card: 'summary_large_image',
      site: handle,
      creator: handle,
      title: brandTitle,
      description: settings.site_description,
      images: [`${origin}${DEFAULT_OG_IMAGE.url}`],
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0e15' },
  ],
  width: 'device-width',
  initialScale: 1,
};

const THEME_INIT = `try{var t=localStorage.getItem('tp-theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const htmlClass = `${inter.variable} ${newsreader.variable}`;

  if (!isSupabaseConfigured()) {
    const missing: string[] = [];
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL');
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY');
    return (
      <html lang="en" className={htmlClass}>
        <body>
          <SetupNotice missing={missing} />
        </body>
      </html>
    );
  }

  return (
    <html lang="en" className={htmlClass} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
