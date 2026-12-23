import type { Metadata } from 'next';
import type { SiteSettings } from './types';
import { absoluteUrl, siteOrigin, truncate } from './utils';

export const DEFAULT_OG_IMAGE = {
  url: '/og-default.png',
  width: 1200,
  height: 630,
  alt: 'Sudonews — Technology, decoded.',
};

/** Covers are written at 1000×563 by the publishing pipeline. */
export const COVER_WIDTH = 1000;
export const COVER_HEIGHT = 563;

export const BRAND_LOGO = {
  url: '/publisher-logo.png',
  width: 180,
  height: 180,
};

export function organizationId(): string {
  return `${siteOrigin()}/#organization`;
}

export function websiteId(): string {
  return `${siteOrigin()}/#website`;
}

export function socialHandle(url?: string | null): string | undefined {
  if (!url) return undefined;
  const match = String(url).match(/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)/i);
  return match ? `@${match[1]}` : undefined;
}

export interface SeoImage {
  url: string;
  width?: number;
  height?: number;
  alt: string;
}

export function coverSeoImage(url: string | null | undefined, alt: string): SeoImage | null {
  if (!url) return null;
  return { url, width: COVER_WIDTH, height: COVER_HEIGHT, alt: alt || DEFAULT_OG_IMAGE.alt };
}

function normalizeImage(image: SeoImage | null | undefined): SeoImage {
  if (!image?.url) {
    return { ...DEFAULT_OG_IMAGE, url: absoluteUrl(DEFAULT_OG_IMAGE.url) };
  }
  return {
    url: /^https?:\/\//i.test(image.url) ? image.url : absoluteUrl(image.url),
    width: image.width,
    height: image.height,
    alt: image.alt || DEFAULT_OG_IMAGE.alt,
  };
}

export interface SeoArticleFields {
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  section?: string;
  tags?: string[];
}

export interface BuildMetadataOptions {
  settings: SiteSettings;
  title: string;
  description: string;
  /** Canonical path, e.g. `/category/ai` or `/latest?page=2`. */
  path: string;
  /** Social title; defaults to the page title with a brand suffix. */
  ogTitle?: string;
  /** Use the title verbatim in <title> instead of applying the site template. */
  absoluteTitle?: boolean;
  image?: SeoImage | null;
  type?: 'website' | 'article' | 'profile';
  article?: SeoArticleFields;
  noindex?: boolean;
  follow?: boolean;
}

/**
 * Single source of truth for page metadata: canonical URL, Open Graph, Twitter
 * card, robots directives and RSS autodiscovery. Every indexable route calls
 * this so no page falls back to generic root metadata.
 */
export function buildMetadata(options: BuildMetadataOptions): Metadata {
  const { settings } = options;
  const brand = settings.site_name || 'Sudonews';
  const image = normalizeImage(options.image);
  const canonical = absoluteUrl(options.path);
  const description = truncate(options.description || settings.site_description || '', 160);
  const hasBrandSuffix = options.title.endsWith(brand);
  const ogTitle =
    options.ogTitle || (options.absoluteTitle || hasBrandSuffix ? options.title : `${options.title} · ${brand}`);
  const handle = socialHandle(settings.twitter);

  const robots: Metadata['robots'] = options.noindex
    ? { index: false, follow: options.follow !== false }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      };

  return {
    title: options.absoluteTitle ? { absolute: options.title } : options.title,
    description,
    alternates: {
      canonical,
      types: {
        'application/rss+xml': absoluteUrl('/rss.xml'),
        'text/plain': absoluteUrl('/llms.txt'),
      },
    },
    openGraph: {
      type: options.type || 'website',
      siteName: brand,
      locale: 'en_US',
      url: canonical,
      title: ogTitle,
      description,
      images: [
        {
          url: image.url,
          width: image.width,
          height: image.height,
          alt: image.alt,
        },
      ],
      ...(options.article || {}),
    },
    twitter: {
      card: 'summary_large_image',
      site: handle,
      creator: handle,
      title: ogTitle,
      description,
      images: [image.url],
    },
    robots,
  };
}

/* ------------------------------------------------------------------ */
/* JSON-LD builders                                                    */
/* ------------------------------------------------------------------ */

export function publisherLd(settings: SiteSettings) {
  return {
    '@type': 'NewsMediaOrganization',
    '@id': organizationId(),
    name: settings.site_name,
    url: `${siteOrigin()}/`,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl(BRAND_LOGO.url),
      width: BRAND_LOGO.width,
      height: BRAND_LOGO.height,
    },
  };
}

export function organizationLd(settings: SiteSettings) {
  const sameAs = [
    settings.website,
    settings.twitter,
    settings.facebook,
    settings.youtube,
    settings.linkedin,
    settings.tiktok,
    settings.github,
  ].filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    '@id': organizationId(),
    name: settings.site_name,
    alternateName: settings.logo_text || undefined,
    url: `${siteOrigin()}/`,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl(BRAND_LOGO.url),
      width: BRAND_LOGO.width,
      height: BRAND_LOGO.height,
    },
    description: settings.site_description,
    email: settings.contact_email || undefined,
    publishingPrinciples: absoluteUrl('/editorial-policy'),
    sameAs,
    contactPoint: settings.contact_email
      ? [
          {
            '@type': 'ContactPoint',
            contactType: 'editorial',
            email: settings.contact_email,
            availableLanguage: ['English'],
          },
        ]
      : undefined,
  };
}

export function websiteLd(settings: SiteSettings) {
  const origin = siteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteId(),
    name: settings.site_name,
    url: `${origin}/`,
    description: settings.site_description,
    inLanguage: 'en',
    publisher: { '@id': organizationId() },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${origin}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbLd(items: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function itemListLd(
  items: Array<{ title: string; slug: string }>,
  startPosition = 1,
) {
  return {
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((article, index) => ({
      '@type': 'ListItem',
      position: startPosition + index,
      url: absoluteUrl(`/news/${article.slug}`),
      name: article.title,
    })),
  };
}

/** CollectionPage wrapper used by home, sections, archive and topic pages. */
export function collectionPageLd(options: {
  url: string;
  name: string;
  description: string;
  items: Array<{ title: string; slug: string }>;
  startPosition?: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${options.url}#webpage`,
    url: options.url,
    name: options.name,
    description: options.description,
    inLanguage: 'en',
    isPartOf: { '@id': websiteId() },
    mainEntity: itemListLd(options.items, options.startPosition || 1),
  };
}
