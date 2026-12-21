import type { CSSProperties } from 'react';
import { AD_SLOT_MAP, slotIdFor } from '@/lib/ads';
import { getAdContext } from '@/lib/site';

interface AdSlotProps {
  slot: string;
  className?: string;
  /** Force the labelled placeholder (used on the admin ad preview page). */
  preview?: boolean;
}

/**
 * Server-rendered AdSense slot with reserved height.
 *
 * Region-aware: the unit ID is resolved from the visitor's edition (US / EU /
 * Global) with a global fallback. Consent decides whether the unit is rendered
 * at all, and unapproved / unconfigured inventory degrades to a labelled
 * placeholder so the layout stays intact.
 */
export default async function AdSlot({ slot, className, preview = false }: AdSlotProps) {
  const def = AD_SLOT_MAP[slot];
  if (!def) return null;

  const { config, decision, region } = await getAdContext();
  if (!config.enabled) return null;

  const unitId = slotIdFor(config, region.region, slot);

  // Test mode (and the admin preview) shows a labelled placeholder so the
  // reserved inventory is visible before AdSense is approved. In live mode a
  // missing unit ID or missing consent simply renders nothing — readers never
  // see internal placeholder copy.
  const showPlaceholder = preview || config.testMode;
  if (!showPlaceholder && (!decision.allowed || !unitId)) return null;

  const placeholder = showPlaceholder;
  const style = { '--ad-h': `${def.minHeight}px` } as CSSProperties;
  const wrapperClass = ['ad-slot', `ad-slot--${slot}`, placeholder ? 'ad-slot--placeholder' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={wrapperClass}
      style={style}
      data-ad-slot={slot}
      data-ad-region={region.region}
      role="complementary"
      aria-label="Advertisement"
    >
      <span className="ad-label">Advertisement</span>
      {placeholder ? (
        <div className="ad-ph">
          <span className="ad-ph-size">{def.size}</span>
          <span className="ad-ph-name">
            {def.label} · {region.short}
          </span>
          <span className="ad-ph-note">
            {config.testMode
              ? 'Test mode — add a unit ID in Admin → AdSense'
              : unitId
                ? 'Preview'
                : 'No unit ID for this region yet'}
          </span>
        </div>
      ) : (
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', height: '100%' }}
          data-ad-client={config.client}
          data-ad-slot={unitId}
          data-ad-format={def.format}
          data-full-width-responsive="true"
          {...(!decision.personalized && config.npaOnDeny ? { 'data-npa': '1' } : {})}
        />
      )}
    </div>
  );
}
