import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Ticker from '@/components/Ticker';
import AdSlot from '@/components/AdSlot';
import AdsScripts from '@/components/AdsScripts';
import ConsentBanner from '@/components/ConsentBanner';
import { getSettings } from '@/lib/data';
import { getAdContext } from '@/lib/site';
import { siteOrigin } from '@/lib/utils';

function consentInit(personalized: boolean, region: string, allowed: boolean, testMode: boolean, client: string): string {
  const state = personalized ? 'granted' : 'denied';
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'${state}',ad_user_data:'${state}',ad_personalization:'${state}',analytics_storage:'${state}',region:${JSON.stringify(region === 'eu' ? ['EU', 'EEA', 'CH', 'GB'] : [])}});gtag('set','ads_data_redaction',${personalized ? 'false' : 'true'});window.__TP_ADS=${JSON.stringify({ region, allowed, personalized, testMode, client })};`;
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, adCtx] = await Promise.all([getSettings(), getAdContext()]);
  const origin = siteOrigin();

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: settings.site_name,
    url: origin,
    description: settings.site_description,
    email: settings.contact_email || undefined,
    sameAs: [settings.website, settings.twitter, settings.facebook, settings.youtube, settings.linkedin, settings.tiktok, settings.github].filter(Boolean),
  };

  const siteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings.site_name,
    url: origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      {/* Consent Mode v2 defaults — must run before any Google tag loads. */}
      <script
        dangerouslySetInnerHTML={{
          __html: consentInit(
            adCtx.decision.personalized,
            adCtx.region.region,
            adCtx.decision.allowed,
            adCtx.config.testMode,
            adCtx.config.client,
          ),
        }}
      />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <Ticker />
      <div className="container">
        <AdSlot slot="top-leaderboard" />
      </div>
      <main id="main">{children}</main>
      <div className="container">
        <AdSlot slot="footer-leaderboard" />
      </div>
      <Footer />
      <AdSlot slot="mobile-anchor" className="ad-slot--anchor" />
      {adCtx.showBanner && <ConsentBanner regionLabel={adCtx.region.label} />}
      <AdsScripts client={adCtx.config.client} allowed={adCtx.decision.allowed && !adCtx.config.testMode} />
      {settings.analytics_id && adCtx.decision.personalized && (
        <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(settings.analytics_id)}`} />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(settings.analytics_id)});`,
            }}
          />
        </>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }} />
    </>
  );
}
