import type { MetadataRoute } from 'next';
import { getArticles, getAuthors, getCategories, getPages } from '@/lib/data';
import { absoluteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, pages, authors] = await Promise.all([
    getArticles({ limit: 1000 }),
    getCategories(),
    getPages(),
    getAuthors(),
  ]);

  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified: new Date(), changeFrequency: 'hourly', priority: 1 },
    { url: absoluteUrl('/latest'), lastModified: new Date(), changeFrequency: 'hourly', priority: 0.8 },
  ];

  for (const category of categories) {
    entries.push({ url: absoluteUrl(`/category/${category.slug}`), changeFrequency: 'daily', priority: 0.7 });
  }
  for (const page of pages) {
    entries.push({ url: absoluteUrl(`/${page.slug}`), lastModified: new Date(page.updated_at), changeFrequency: 'monthly', priority: 0.4 });
  }
  for (const author of authors) {
    entries.push({ url: absoluteUrl(`/author/${author.id}`), changeFrequency: 'weekly', priority: 0.4 });
  }
  for (const article of articles.items) {
    entries.push({
      url: absoluteUrl(`/news/${article.slug}`),
      lastModified: new Date(article.updated_at || article.published_at || Date.now()),
      changeFrequency: 'daily',
      priority: 0.9,
    });
  }

  return entries;
}
