import type { MetadataRoute } from 'next';
import { getArticles, getAuthors, getCategories, getPages, getTagIndex } from '@/lib/data';
import { absoluteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function toDate(...values: Array<string | null | undefined>): Date | undefined {
  for (const value of values) {
    if (!value) continue;
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, pages, authors, tags] = await Promise.all([
    getArticles({ limit: 1000 }),
    getCategories(),
    getPages(),
    getAuthors(),
    getTagIndex(),
  ]);

  const live = articles.items;
  const latestStamp = toDate(...live.map((a) => a.updated_at || a.published_at));

  const lastByCategory = new Map<string, Date>();
  const lastByAuthor = new Map<string, Date>();
  for (const article of live) {
    const stamp = toDate(article.updated_at, article.published_at);
    if (!stamp) continue;
    if (article.category_id) {
      const current = lastByCategory.get(article.category_id);
      if (!current || stamp > current) lastByCategory.set(article.category_id, stamp);
    }
    if (article.author_id) {
      const current = lastByAuthor.get(article.author_id);
      if (!current || stamp > current) lastByAuthor.set(article.author_id, stamp);
    }
  }

  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified: latestStamp, changeFrequency: 'hourly', priority: 1 },
    { url: absoluteUrl('/latest'), lastModified: latestStamp, changeFrequency: 'hourly', priority: 0.8 },
  ];

  for (const category of categories) {
    entries.push({
      url: absoluteUrl(`/category/${category.slug}`),
      lastModified: lastByCategory.get(category.id),
      changeFrequency: 'daily',
      priority: 0.7,
    });
  }
  for (const tag of tags) {
    entries.push({
      url: absoluteUrl(`/tag/${encodeURIComponent(tag.slug)}`),
      lastModified: toDate(tag.latest),
      changeFrequency: 'weekly',
      priority: 0.5,
    });
  }
  for (const page of pages) {
    entries.push({
      url: absoluteUrl(`/${page.slug}`),
      lastModified: toDate(page.updated_at),
      changeFrequency: 'monthly',
      priority: 0.4,
    });
  }
  for (const author of authors) {
    // Author pages with no published stories return 404; keep them out of the sitemap.
    if (!lastByAuthor.has(author.id)) continue;
    entries.push({
      url: absoluteUrl(`/author/${author.id}`),
      lastModified: lastByAuthor.get(author.id),
      changeFrequency: 'weekly',
      priority: 0.4,
    });
  }
  for (const article of live) {
    entries.push({
      url: absoluteUrl(`/news/${article.slug}`),
      lastModified: toDate(article.updated_at, article.published_at),
      changeFrequency: 'daily',
      priority: 0.9,
    });
  }

  return entries;
}
