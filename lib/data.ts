import { cache } from 'react';
import { adminClient, isSupabaseConfigured } from './supabase/admin';
import { DEFAULT_SETTINGS } from './settings';
import { tagSlug } from './utils';
import type {
  Article, ArticleStatus, Author, Category, Comment, MediaItem, SitePage, SiteSettings, Subscriber,
} from './types';

const ARTICLE_SELECT =
  '*, category:categories(id,slug,name,description,color,sort_order), author:profiles(id,name,bio,role,avatar_url)';

function rows<T>(data: unknown): T[] {
  return (Array.isArray(data) ? data : []) as T[];
}

function one<T>(data: unknown): T | null {
  return (data ? (data as T) : null);
}

function logError(scope: string, error: unknown) {
  if (error) console.error(`[data:${scope}]`, error);
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured()) return { ...DEFAULT_SETTINGS };
  try {
    const { data, error } = await adminClient().from('settings').select('key,value');
    if (error) throw error;
    const merged: SiteSettings = { ...DEFAULT_SETTINGS };
    for (const row of rows<{ key: string; value: string }>(data)) {
      if (row.key) merged[row.key] = row.value ?? '';
    }
    return merged;
  } catch (error) {
    logError('settings', error);
    return { ...DEFAULT_SETTINGS };
  }
});

export async function saveSettings(values: Record<string, string>): Promise<{ ok: boolean; error?: string }> {
  const entries = Object.entries(values).map(([key, value]) => ({ key, value: String(value ?? '') }));
  if (!entries.length) return { ok: true };
  const { error } = await adminClient().from('settings').upsert(entries, { onConflict: 'key' });
  if (error) {
    logError('saveSettings', error);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export const getCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await adminClient()
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  logError('categories', error);
  return rows<Category>(data);
});

export const getCategoryBySlug = cache(async (slug: string): Promise<Category | null> => {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await adminClient().from('categories').select('*').eq('slug', slug).maybeSingle();
  logError('category', error);
  return one<Category>(data);
});

/* ------------------------------------------------------------------ */
/* Articles                                                            */
/* ------------------------------------------------------------------ */

export interface ArticleQuery {
  status?: ArticleStatus | 'all';
  /** Admin tables: match the literal status instead of the public "live" rule. */
  exactStatus?: boolean;
  limit?: number;
  offset?: number;
  categoryId?: string | null;
  categorySlug?: string;
  tag?: string;
  authorId?: string;
  search?: string;
  featured?: boolean;
  breaking?: boolean;
  orderBy?: 'published_at' | 'views' | 'created_at' | 'updated_at';
  ascending?: boolean;
}

export async function getArticles(query: ArticleQuery = {}): Promise<{ items: Article[]; total: number }> {
  if (!isSupabaseConfigured()) return { items: [], total: 0 };
  const {
    status = 'published', exactStatus = false, limit = 12, offset = 0, categoryId, categorySlug, tag,
    authorId, search, featured, breaking, orderBy = 'published_at', ascending = false,
  } = query;

  let builder = adminClient().from('articles').select(ARTICLE_SELECT, { count: 'exact' });

  if (status !== 'all') {
    if (status === 'published' && !exactStatus) {
      // Public view: published stories plus scheduled ones whose time has come.
      builder = builder.in('status', ['published', 'scheduled']).lte('published_at', new Date().toISOString());
    } else {
      builder = builder.eq('status', status);
      if (status === 'published') builder = builder.lte('published_at', new Date().toISOString());
    }
  }
  if (categoryId) builder = builder.eq('category_id', categoryId);
  if (authorId) builder = builder.eq('author_id', authorId);
  if (featured) builder = builder.eq('is_featured', true);
  if (breaking) builder = builder.eq('is_breaking', true);
  if (tag) {
    // Tags are stored with their original casing ("AI safety", "OpenAI") while
    // URLs use slugs ("ai-safety", "openai"). Resolve every stored spelling
    // that maps to the same slug and match any of them.
    const info = await resolveTag(tagSlug(tag));
    const values = info?.values?.length ? info.values : [tag];
    builder = builder.overlaps('tags', values);
  }
  if (categorySlug) {
    const category = await getCategoryBySlug(categorySlug);
    if (!category) return { items: [], total: 0 };
    builder = builder.eq('category_id', category.id);
  }
  if (search) {
    const q = search.replace(/[%,()]/g, ' ').trim();
    if (q) builder = builder.or(`title.ilike.%${q}%,dek.ilike.%${q}%,content.ilike.%${q}%`);
  }

  builder = builder
    .order(orderBy, { ascending, nullsFirst: false })
    .range(offset, offset + limit - 1);

  const { data, error, count } = await builder;
  logError('articles', error);
  return { items: rows<Article>(data), total: count ?? 0 };
}

export const getArticleBySlug = cache(async (slug: string, includeUnpublished = false): Promise<Article | null> => {
  if (!isSupabaseConfigured()) return null;
  let builder = adminClient().from('articles').select(ARTICLE_SELECT).eq('slug', slug);
  if (!includeUnpublished) {
    builder = builder.in('status', ['published', 'scheduled']).lte('published_at', new Date().toISOString());
  }
  const { data, error } = await builder.maybeSingle();
  logError('article', error);
  return one<Article>(data);
});

export const getArticleById = cache(async (id: string): Promise<Article | null> => {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await adminClient().from('articles').select(ARTICLE_SELECT).eq('id', id).maybeSingle();
  logError('articleById', error);
  return one<Article>(data);
});

export async function getBreaking(limit = 5): Promise<Article[]> {
  const { items } = await getArticles({ breaking: true, limit });
  return items;
}

export async function getFeatured(limit = 5): Promise<Article[]> {
  const { items } = await getArticles({ featured: true, limit });
  return items;
}

export async function getPopular(limit = 5): Promise<Article[]> {
  const { items } = await getArticles({ limit, orderBy: 'views', ascending: false });
  return items;
}

export async function getRelated(article: Article, limit = 3): Promise<Article[]> {
  if (!article.category_id) {
    const { items } = await getArticles({ limit });
    return items.filter((a) => a.id !== article.id);
  }
  const { data, error } = await adminClient()
    .from('articles')
    .select(ARTICLE_SELECT)
    .in('status', ['published', 'scheduled'])
    .lte('published_at', new Date().toISOString())
    .eq('category_id', article.category_id)
    .neq('id', article.id)
    .order('published_at', { ascending: false })
    .limit(limit);
  logError('related', error);
  const items = rows<Article>(data);
  if (items.length >= limit) return items;
  const { items: extra } = await getArticles({ limit: limit * 2 });
  const seen = new Set([article.id, ...items.map((a) => a.id)]);
  return [...items, ...extra.filter((a) => !seen.has(a.id))].slice(0, limit);
}

export async function incrementViews(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const { error } = await adminClient().rpc('increment_article_views', { p_id: id });
  if (error) {
    const current = await adminClient().from('articles').select('views').eq('id', id).maybeSingle();
    const views = Number(current.data?.views || 0) + 1;
    await adminClient().from('articles').update({ views }).eq('id', id);
  }
}

export interface TagInfo {
  /** URL slug, e.g. `ai-safety`. */
  slug: string;
  /** Display label as stored in the newsroom CMS, e.g. `AI safety`. */
  label: string;
  /** Every stored spelling that normalises to this slug. */
  values: string[];
  count: number;
  /** Most recent update among stories carrying the tag. */
  latest: string | null;
}

export const getTagIndex = cache(async (): Promise<TagInfo[]> => {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await adminClient()
    .from('articles')
    .select('tags,updated_at,published_at')
    .in('status', ['published', 'scheduled'])
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .limit(2000);
  logError('tagIndex', error);
  const map = new Map<string, TagInfo>();
  for (const row of rows<{ tags: string[] | null; updated_at: string | null; published_at: string | null }>(data)) {
    const stamp = row.updated_at || row.published_at;
    const seenOnRow = new Set<string>();
    for (const raw of row.tags || []) {
      const value = String(raw).trim();
      if (!value) continue;
      const slug = tagSlug(value);
      if (!slug) continue;
      let entry = map.get(slug);
      if (!entry) {
        entry = { slug, label: value, values: [], count: 0, latest: null };
        map.set(slug, entry);
      }
      if (!entry.values.includes(value)) entry.values.push(value);
      if (!seenOnRow.has(slug)) {
        entry.count += 1;
        seenOnRow.add(slug);
      }
      if (stamp && (!entry.latest || new Date(stamp).getTime() > new Date(entry.latest).getTime())) {
        entry.latest = stamp;
      }
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
});

export const resolveTag = cache(async (slug: string): Promise<TagInfo | null> => {
  const index = await getTagIndex();
  const needle = tagSlug(slug);
  return index.find((entry) => entry.slug === needle) || null;
});

export const getTags = cache(async (limit = 18): Promise<Array<{ tag: string; count: number }>> => {
  const index = await getTagIndex();
  return index.slice(0, limit).map((entry) => ({ tag: entry.label, count: entry.count }));
});

/* ------------------------------------------------------------------ */
/* Authors                                                             */
/* ------------------------------------------------------------------ */

export const getAuthors = cache(async (): Promise<Author[]> => {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await adminClient()
    .from('profiles')
    .select('id,name,bio,role,avatar_url,email')
    .order('name');
  logError('authors', error);
  return rows<Author>(data);
});

export const getAuthorById = cache(async (id: string): Promise<Author | null> => {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await adminClient()
    .from('profiles')
    .select('id,name,bio,role,avatar_url,email')
    .eq('id', id)
    .maybeSingle();
  logError('author', error);
  return one<Author>(data);
});

/* ------------------------------------------------------------------ */
/* Static pages                                                        */
/* ------------------------------------------------------------------ */

export const getPages = cache(async (): Promise<SitePage[]> => {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await adminClient().from('pages').select('*').order('title');
  logError('pages', error);
  return rows<SitePage>(data);
});

export const getPageBySlug = cache(async (slug: string): Promise<SitePage | null> => {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await adminClient().from('pages').select('*').eq('slug', slug).maybeSingle();
  logError('page', error);
  return one<SitePage>(data);
});

/* ------------------------------------------------------------------ */
/* Comments                                                            */
/* ------------------------------------------------------------------ */

export async function getApprovedComments(articleId: string): Promise<Comment[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await adminClient()
    .from('comments')
    .select('*')
    .eq('article_id', articleId)
    .eq('status', 'approved')
    .order('created_at', { ascending: true });
  logError('comments', error);
  return rows<Comment>(data);
}

export async function getComments(filter: { status?: string; limit?: number } = {}): Promise<Comment[]> {
  if (!isSupabaseConfigured()) return [];
  let builder = adminClient()
    .from('comments')
    .select('*, article:articles(id,slug,title)')
    .order('created_at', { ascending: false })
    .limit(filter.limit || 100);
  if (filter.status && filter.status !== 'all') builder = builder.eq('status', filter.status);
  const { data, error } = await builder;
  logError('adminComments', error);
  return rows<Comment & { article?: { slug: string; title: string } }>(data);
}

export async function countComments(status?: string): Promise<number> {
  if (!isSupabaseConfigured()) return 0;
  let builder = adminClient().from('comments').select('*', { count: 'exact', head: true });
  if (status) builder = builder.eq('status', status);
  const { count } = await builder;
  return count || 0;
}

export async function createComment(input: {
  articleId: string; name: string; email: string; body: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { error } = await adminClient().from('comments').insert({
    article_id: input.articleId,
    name: input.name,
    email: input.email,
    body: input.body,
    status: 'pending',
  });
  if (error) {
    logError('createComment', error);
    return { ok: false, error: 'Could not save your comment.' };
  }
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Subscribers                                                         */
/* ------------------------------------------------------------------ */

export async function getSubscribers(limit = 500): Promise<Subscriber[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await adminClient()
    .from('subscribers')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  logError('subscribers', error);
  return rows<Subscriber>(data);
}

export async function countSubscribers(): Promise<number> {
  if (!isSupabaseConfigured()) return 0;
  const { count } = await adminClient().from('subscribers').select('*', { count: 'exact', head: true });
  return count || 0;
}

export async function addSubscriber(email: string, source = 'site'): Promise<{ ok: boolean; message: string }> {
  const { error } = await adminClient()
    .from('subscribers')
    .upsert({ email: email.toLowerCase(), status: 'confirmed', source }, { onConflict: 'email' });
  if (error) {
    logError('addSubscriber', error);
    return { ok: false, message: 'Something went wrong. Please try again.' };
  }
  return { ok: true, message: 'You are on the list. Look out for the next briefing.' };
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export async function getMedia(limit = 120): Promise<MediaItem[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await adminClient()
    .from('media')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  logError('media', error);
  return rows<MediaItem>(data);
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export interface DashboardStats {
  published: number;
  drafts: number;
  scheduled: number;
  views: number;
  subscribers: number;
  pendingComments: number;
  media: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!isSupabaseConfigured()) {
    return { published: 0, drafts: 0, scheduled: 0, views: 0, subscribers: 0, pendingComments: 0, media: 0 };
  }
  const client = adminClient();
  const [published, drafts, scheduled, subs, pending, media, viewRows] = await Promise.all([
    client.from('articles').select('*', { count: 'exact', head: true }).eq('status', 'published'),
    client.from('articles').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
    client.from('articles').select('*', { count: 'exact', head: true }).eq('status', 'scheduled'),
    client.from('subscribers').select('*', { count: 'exact', head: true }),
    client.from('comments').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    client.from('media').select('*', { count: 'exact', head: true }),
    client.from('articles').select('views'),
  ]);
  const views = rows<{ views: number }>(viewRows.data).reduce((sum, row) => sum + Number(row.views || 0), 0);
  return {
    published: published.count || 0,
    drafts: drafts.count || 0,
    scheduled: scheduled.count || 0,
    views,
    subscribers: subs.count || 0,
    pendingComments: pending.count || 0,
    media: media.count || 0,
  };
}
