export type ArticleStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  sort_order: number;
}

export interface Author {
  id: string;
  name: string;
  email?: string;
  bio: string;
  role: string;
  avatar_url?: string | null;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  dek: string;
  content: string;
  cover_image: string;
  cover_credit: string;
  category_id: string | null;
  author_id: string | null;
  status: ArticleStatus;
  is_featured: boolean;
  is_breaking: boolean;
  tags: string[];
  seo_title: string;
  seo_description: string;
  views: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  author?: Author | null;
}

export interface SitePage {
  id: string;
  slug: string;
  title: string;
  content: string;
  show_in_footer: boolean;
  updated_at: string;
}

export interface MediaItem {
  id: string;
  filename: string;
  path: string;
  url: string;
  mime: string;
  size: number;
  alt: string;
  created_at: string;
}

export interface Comment {
  id: string;
  article_id: string;
  name: string;
  email: string;
  body: string;
  status: 'pending' | 'approved' | 'spam';
  created_at: string;
  /** Joined in admin queries. */
  article?: { id?: string; slug: string; title: string } | null;
}

export interface Subscriber {
  id: string;
  email: string;
  status: string;
  source: string;
  created_at: string;
}

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  site_description: string;
  logo_text: string;
  contact_email: string;
  footer_note: string;
  website: string;
  twitter: string;
  linkedin: string;
  facebook: string;
  youtube: string;
  tiktok: string;
  github: string;
  analytics_id: string;
  newsletter_prompt: string;
  comments_enabled: string;
  adsense_enabled: string;
  adsense_client: string;
  adsense_test_mode: string;
  gdpr_mode: string;
  ads_config: string;
  [key: string]: string;
}

export type Region = 'us' | 'eu' | 'row';

export interface RegionInfo {
  region: Region;
  label: string;
  short: string;
  edition: string;
}

export interface AdSlotDef {
  key: string;
  label: string;
  size: string;
  format: string;
  minHeight: number;
  placements: string;
}
