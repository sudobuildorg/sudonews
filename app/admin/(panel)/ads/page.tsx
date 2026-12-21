import { SubmitButton } from '@/components/admin/Buttons';
import { Notice, Topbar } from '@/components/admin/ui';
import { saveAdsSettings } from '@/lib/actions/settings';
import { AD_SLOTS, adsConfigFromSettings } from '@/lib/ads';
import { getSettings } from '@/lib/data';
import { siteOrigin } from '@/lib/utils';
import type { Region } from '@/lib/types';

interface Props {
  searchParams: Promise<{ saved?: string; error?: string }>;
}

const REGIONS: Array<{ key: Region; label: string; hint: string }> = [
  { key: 'us', label: 'United States', hint: 'Higher RPM — dedicated units for US traffic' },
  { key: 'eu', label: 'Europe', hint: 'EU/EEA/UK/CH visitors · consent-first' },
  { key: 'row', label: 'Global fallback', hint: 'Used when a region has no dedicated unit' },
];

export default async function AdminAdsPage({ searchParams }: Props) {
  const { saved, error } = await searchParams;
  const settings = await getSettings();
  const ads = adsConfigFromSettings(settings);
  const gdprMode = ['eu_only', 'all', 'off'].includes(settings.gdpr_mode) ? settings.gdpr_mode : 'eu_only';
  const configured = ads.client && AD_SLOTS.some((slot) => Object.values(ads.slots).some((units) => units[slot.key]));

  return (
    <>
      <Topbar title="Ads & AdSense" />
      <div className="admin-content">
        {saved && <Notice type="success">AdSense settings saved. Changes are live on the next page load.</Notice>}
        {error === 'client' && (
          <Notice type="error">
            The publisher ID must look like <code>ca-pub-1234567890123456</code> (16 digits). Leave it empty to keep
            showing placeholders.
          </Notice>
        )}
        {error === 'save' && <Notice type="error">Settings could not be saved. Check your Supabase connection and try again.</Notice>}

        <Notice type="info">
          <strong>How region-aware serving works.</strong> Each visitor is matched to an edition: the{' '}
          <code>tp_edition</code> cookie, then Vercel’s <code>x-vercel-ip-country</code> geo header, then{' '}
          <code>Accept-Language</code>. We serve the US unit for American readers, the Europe unit for EU/EEA/UK/CH
          readers and the Global fallback everywhere else. Empty units automatically fall back to Global.
        </Notice>

        <form action={saveAdsSettings}>
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>Publisher &amp; consent</h2>
                <p>One AdSense account, three regional slot maps, built-in GDPR consent handling.</p>
              </div>
              <span className={`badge badge--status ${ads.enabled && !ads.testMode && ads.client ? 'badge--published' : 'badge--scheduled'}`}>
                {!ads.enabled ? 'Ads off' : ads.testMode ? 'Test mode' : ads.client ? 'Live' : 'Placeholders'}
              </span>
            </div>
            <div className="panel-body">
              <div className="form-grid">
                <div className="form-row">
                  <label className="label" htmlFor="client">AdSense publisher ID</label>
                  <input
                    id="client"
                    name="client"
                    className="input"
                    defaultValue={ads.client}
                    placeholder="ca-pub-1234567890123456"
                    pattern="ca-pub-\d{10,20}"
                    title="Format: ca-pub- followed by digits"
                    spellCheck={false}
                    autoComplete="off"
                  />
                  <p className="hint">
                    From AdSense → Account → Settings → Account information. <code>ads.txt</code> updates automatically at{' '}
                    <code>{siteOrigin().replace(/^https?:\/\//, '')}/ads.txt</code>.
                  </p>
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="gdpr_mode">Consent requirement (GDPR / CCPA)</label>
                  <select id="gdpr_mode" name="gdpr_mode" className="select" defaultValue={gdprMode}>
                    <option value="eu_only">EU / EEA / UK / CH visitors only — recommended</option>
                    <option value="all">All visitors, worldwide (strictest)</option>
                    <option value="off">Off — never gate ads on consent (not recommended in the EU)</option>
                  </select>
                  <p className="hint">
                    Visitors who must consent see a banner before any ad script runs. Google Consent Mode v2 defaults
                    are set to denied until they choose “Accept all”.
                  </p>
                </div>
              </div>

              <div className="form-grid" style={{ marginTop: 4 }}>
                <label className="switch" style={{ padding: '8px 0' }}>
                  <input type="checkbox" name="enabled" defaultChecked={ads.enabled} />
                  <span>
                    <strong>AdSense enabled</strong>
                    <span className="hint" style={{ display: 'block' }}>Turn off to remove all ad slots from the public site.</span>
                  </span>
                </label>
                <label className="switch" style={{ padding: '8px 0' }}>
                  <input type="checkbox" name="testMode" defaultChecked={ads.testMode} />
                  <span>
                    <strong>Test mode — labelled placeholders</strong>
                    <span className="hint" style={{ display: 'block' }}>
                      Shows reserved-height placeholder boxes instead of live ads. Use while your AdSense account is in
                      review, then turn off to serve real ads.
                    </span>
                  </span>
                </label>
                <label className="switch" style={{ padding: '8px 0' }}>
                  <input type="checkbox" name="npaOnDeny" defaultChecked={ads.npaOnDeny} />
                  <span>
                    <strong>Non-personalised ads after denial</strong>
                    <span className="hint" style={{ display: 'block' }}>
                      Documentation hint for AdSense NPA requests. When a visitor declines, Sudonews currently shows no
                      ad units at all (strict opt-in).
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>Ad units by region</h2>
                <p>
                  Create one display unit per slot in AdSense, then paste its <code>data-ad-slot</code> ID (digits only).
                  Leave any cell empty to fall back to Global. In live mode a slot without a unit ID shows nothing; in test mode it shows a placeholder.
                </p>
              </div>
            </div>
            <div className="panel-body panel-body--flush">
              <div className="table-wrap">
                <table className="ad-grid">
                  <thead>
                    <tr>
                      <th style={{ minWidth: 220 }}>Slot</th>
                      {REGIONS.map((region) => (
                        <th key={region.key} style={{ minWidth: 190 }}>
                          {region.label}
                          <div style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, fontSize: 10.5, color: 'var(--faint)' }}>
                            {region.hint}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {AD_SLOTS.map((slot) => (
                      <tr key={slot.key}>
                        <td>
                          <div className="slot-name">{slot.label}</div>
                          <div className="slot-meta">{slot.size} · {slot.placements}</div>
                          <div className="slot-meta" style={{ fontFamily: 'ui-monospace, monospace' }}>{slot.key}</div>
                        </td>
                        {REGIONS.map((region) => (
                          <td key={region.key}>
                            <input
                              name={`slot_${region.key}_${slot.key}`}
                              className="input"
                              inputMode="numeric"
                              pattern="\d*"
                              maxLength={20}
                              defaultValue={ads.slots[region.key]?.[slot.key] || ''}
                              placeholder="data-ad-slot"
                              aria-label={`${slot.label} unit ID — ${region.label}`}
                              spellCheck={false}
                              autoComplete="off"
                              style={{ width: '100%' }}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="panel-body" style={{ borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <span className="small muted">
                {configured
                  ? 'Some units are configured. In test mode, placeholders show the region and unit ID bound to each slot.'
                  : 'No unit IDs yet — placeholders will show the region, slot name and reserved size.'}
              </span>
              <SubmitButton className="btn btn--primary">Save AdSense settings</SubmitButton>
            </div>
          </div>
        </form>

        <div className="panel">
          <div className="panel-head">
            <h2>Launch checklist for AdSense approval</h2>
          </div>
          <div className="panel-body">
            <ol className="checklist">
              <li><strong>Publish original reporting.</strong> Aim for at least 25–30 substantial articles with clear bylines, dates and sources before you apply.</li>
              <li><strong>Finish the trust pages.</strong> About, Contact, Privacy Policy, Cookie Policy, Terms, Editorial Policy and Advertise — all are editable under <code>Pages</code>.</li>
              <li><strong>Add your publisher ID</strong> above and keep <em>Test mode</em> on while your application is reviewed.</li>
              <li><strong>Verify ads.txt and crawlers.</strong> Make sure <code>/ads.txt</code>, <code>/robots.txt</code>, <code>/sitemap.xml</code> and <code>/rss.xml</code> resolve on your production domain.</li>
              <li><strong>Keep GDPR consent switched on</strong> for EU/EEA/UK/CH readers — Google requires a certified CMP or Consent Mode v2 for personalised ads in the EEA.</li>
              <li><strong>Go live.</strong> Once approved, paste the unit IDs in the table, turn <em>Test mode</em> off and save.</li>
            </ol>
          </div>
        </div>
      </div>
    </>
  );
}
