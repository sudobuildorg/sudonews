import { getAdminUser } from '@/lib/auth';
import { getSubscribers } from '@/lib/data';

function csvCell(value: string): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

export async function GET() {
  const user = await getAdminUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  const subscribers = await getSubscribers(5000);
  const lines = ['email,status,source,subscribed_at'];
  for (const s of subscribers) {
    lines.push([csvCell(s.email), csvCell(s.status), csvCell(s.source), csvCell(s.created_at)].join(','));
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="sudonews-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
