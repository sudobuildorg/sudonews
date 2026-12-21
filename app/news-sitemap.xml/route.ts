import { getArticles, getSettings } from '@/lib/data';
import { absoluteUrl, truncate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function xml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Google News sitemap: stories published in the last 48 hours.
 * Submit this alongside /sitemap.xml in Google Search Console.
 */
export async function GET() {
  const [settings, { items }] = await Promise.all([getSettings(), getArticles({ limit: 100 })]);
  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  const recent = items.filter((a) => a.published_at && new Date(a.published_at).getTime() >= cutoff);

  const urls = recent
    .map(
      (a) => `  <url>
    <loc>${xml(absoluteUrl(`/news/${a.slug}`))}</loc>
    <news:news>
      <news:publication>
        <news:name>${xml(settings.site_name)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${new Date(a.published_at as string).toISOString()}</news:publication_date>
      <news:title>${xml(truncate(a.title, 110))}</news:title>
      ${a.tags[0] ? `<news:keywords>${xml(a.tags.join(', '))}</news:keywords>` : ''}
    </news:news>
  </url>`,
    )
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
  });
}
