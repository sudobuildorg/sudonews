import Link from 'next/link';
import { getBreaking } from '@/lib/data';
import { IconBolt } from './icons';

export default async function Ticker() {
  const breaking = await getBreaking(5);
  if (!breaking.length) return null;

  const loop = [...breaking, ...breaking];

  return (
    <div className="ticker" aria-label="Breaking news">
      <span className="ticker-label">
        <IconBolt width={13} height={13} /> Breaking
      </span>
      <div className="ticker-track">
        <div className="ticker-move">
          {loop.map((article, i) => (
            <Link key={`${article.id}-${i}`} href={`/news/${article.slug}`} className="ticker-item" aria-hidden={i >= breaking.length}>
              {article.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
