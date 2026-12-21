import Image from 'next/image';
import { gradientFor, initialsFor } from '@/lib/utils';

const OPTIMIZABLE = [
  /^https:\/\/images\.unsplash\.com\//,
  /^https:\/\/plus\.unsplash\.com\//,
  /^https:\/\/[a-z0-9-]+\.supabase\.(co|in)\//,
];

export function isOptimizable(src: string): boolean {
  return OPTIMIZABLE.some((re) => re.test(src));
}

interface CoverImageProps {
  src?: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  seed?: string;
}

/**
 * Fills a positioned parent (.card-media). Uses next/image for hosts we trust
 * and falls back to a deterministic gradient so cards never look broken.
 */
export default function CoverImage({ src, alt, sizes = '(max-width: 768px) 100vw, 33vw', priority = false, seed }: CoverImageProps) {
  if (!src) {
    const label = seed || alt || 'Sudonews';
    return (
      <span className="cover-fallback" style={{ background: gradientFor(label) }} aria-hidden="true">
        <span>{initialsFor(label)}</span>
      </span>
    );
  }
  if (isOptimizable(src)) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
  );
}
