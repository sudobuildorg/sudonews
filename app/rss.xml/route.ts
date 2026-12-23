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

export async function GET() {
  const [settings, { items }] = await Promise.all([getSettings(), getArticles({ limit: 30 })]);
  const now = new Date().toUTCString();

  const entries = items
    .map((a) => {
      const link = absoluteUrl(`/news/${a.slug}`);
      const pubDate = a.published_at ? new Date(a.published_at).toUTCString() : now;
      const categories = [
        a.category?.name ? `<category>${xml(a.category.name)}</category>` : '',
        ...a.tags.map((t) => `<category>${xml(t)}</category>`),
      ].join('');
      return `    <item>
      <title>${xml(a.title)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <dc:creator>${xml(a.author?.name || settings.site_name)}</dc:creator>
      ${categories}
      <description>${xml(a.dek || truncate(a.content, 220))}</description>
    </item>`;
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(settings.site_name)}</title>
    <link>${xml(absoluteUrl('/'))}</link>
    <atom:link href="${xml(absoluteUrl('/rss.xml'))}" rel="self" type="application/rss+xml" />
    <description>${xml(settings.site_description)}</description>
    <language>en-us</language>
    <copyright>© ${new Date().getUTCFullYear()} ${xml(settings.site_name)}</copyright>
    <managingEditor>${xml(settings.contact_email || settings.site_name)} (${xml(settings.site_name)})</managingEditor>
    <lastBuildDate>${now}</lastBuildDate>
    <ttl>15</ttl>
${entries}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
  });
}
