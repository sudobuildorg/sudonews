import type { Metadata, Viewport } from 'next';
import { Inter, Newsreader } from 'next/font/google';
import './globals.css';
import SetupNotice from '@/components/SetupNotice';
import { getSettings } from '@/lib/data';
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
  return {
    metadataBase: new URL(siteOrigin()),
    title: {
      default: `${settings.site_name} — ${settings.site_tagline}`,
      template: `%s · ${settings.site_name}`,
    },
    description: settings.site_description,
    applicationName: settings.site_name,
    openGraph: {
      type: 'website',
      siteName: settings.site_name,
      title: `${settings.site_name} — ${settings.site_tagline}`,
      description: settings.site_description,
      locale: 'en_US',
    },
    twitter: { card: 'summary_large_image' },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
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
