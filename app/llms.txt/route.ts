import { getArticles, getCategories, getPages, getSettings, getTagIndex } from '@/lib/data';
import type { SitePage } from '@/lib/types';
import { absoluteUrl, stripHtml, truncate } from '@/lib/utils';

export const revalidate = 3600;

/** Collapse CMS copy into one clean line for a Markdown list note. */
function oneLine(value: string, max = 160): string {
  const text = stripHtml(value || '').replace(/\s+/g, ' ').trim();
  return truncate(text, max).replace(/\r?\n/g, ' ');
}

function mdLabel(value: string): string {
  return (value || '').replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();
}

function linkItem(label: string, path: string, note?: string): string {
  const url = absoluteUrl(path);
  return note ? `- [${mdLabel(label)}](${url}): ${oneLine(note)}` : `- [${mdLabel(label)}](${url})`;
}

export async function GET() {
  const [settings, categories, latest, tags, pages] = await Promise.all([
    getSettings(),
    getCategories(),
    getArticles({ limit: 20 }),
    getTagIndex(),
    getPages(),
  ]);

  const name = settings.site_name || 'Sudonews';
  const lines: string[] = [];

  lines.push(`# ${name}`);
  lines.push('');
  lines.push(`> ${oneLine(settings.site_description || 'Technology news and analysis for readers in the United States and Europe.', 300)}`);
  lines.push('');
  lines.push(
    `${name} is an independent technology newsroom covering artificial intelligence, cybersecurity, startups, chips, policy and Big Tech, reported for readers in the United States and Europe.`,
  );
  lines.push('');

  if (latest.items.length) {
    lines.push('## Latest stories');
    lines.push('');
    for (const article of latest.items) {
      lines.push(linkItem(article.title, `/news/${article.slug}`, article.dek || article.category?.name || 'News'));
    }
    lines.push('');
  }

  if (categories.length) {
    lines.push('## Sections');
    lines.push('');
    for (const category of categories) {
      lines.push(
        linkItem(
          category.name,
          `/category/${category.slug}`,
          category.description || `The latest ${category.name} news and analysis from ${name}.`,
        ),
      );
    }
    lines.push('');
  }

  if (tags.length) {
    lines.push('## Topics');
    lines.push('');
    for (const tag of tags.slice(0, 20)) {
      lines.push(
        linkItem(
          tag.label,
          `/tag/${tag.slug}`,
          `${tag.count} ${tag.count === 1 ? 'story' : 'stories'} tagged ${tag.label} on ${name}.`,
        ),
      );
    }
    lines.push('');
  }

  lines.push('## Pages and feeds');
  lines.push('');
  lines.push(linkItem('Latest news', '/latest', `Every story published on ${name}, newest first.`));
  const feedPaths = new Set(['/latest']);
  const contactHandledBelow = pages.some((page) => page.slug === 'contact') && Boolean(settings.contact_email);
  if (contactHandledBelow) feedPaths.add('/contact');
  for (const page of pages as SitePage[]) {
    const path = `/${page.slug}`;
    if (feedPaths.has(path)) continue;
    feedPaths.add(path);
    lines.push(linkItem(page.title, path, oneLine(page.content, 140)));
  }
  lines.push(linkItem('RSS feed', '/rss.xml', `The latest ${name} stories in RSS 2.0.`));
  lines.push(linkItem('XML sitemap', '/sitemap.xml', 'Complete index of every page, section, topic and story.'));
  lines.push(linkItem('Google News sitemap', '/news-sitemap.xml', 'Recent articles formatted for Google News.'));
  lines.push('');

  lines.push('## Contact');
  lines.push('');
  if (settings.contact_email) {
    lines.push(
      linkItem(
        `Contact ${name}`,
        '/contact',
        `Email ${settings.contact_email} with news tips, corrections and partnership enquiries.`,
      ),
    );
  }
  if (settings.website) {
    lines.push(linkItem(`${name} on the web`, settings.website, `Official website for ${name}.`));
  }
  lines.push('');

  const body = `${lines.join('\n').trim()}\n`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
