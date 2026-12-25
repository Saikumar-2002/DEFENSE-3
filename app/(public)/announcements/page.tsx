import Link from 'next/link';
import { Calendar } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { listAnnouncements } from '@/services/announcement.service';
import { branchBadgeColor, formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Public Announcements',
  description: 'Latest public notices, heritage archive releases, and educational outreach updates.',
};

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: { branch?: string };
}) {
  const branchSlug = searchParams.branch || undefined;
  const { items } = await listAnnouncements({ branchSlug, limit: 30 });

  return (
    <div className="container py-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Announcements' }]} />

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-defence-gold">
            Public Information Desk
          </p>
          <h1 className="mt-1 font-display text-4xl font-bold uppercase tracking-wide">
            News &amp; Announcements
          </h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            ['', 'All'],
            ['army', 'Army'],
            ['navy', 'Navy'],
            ['air-force', 'Air Force'],
          ].map(([slug, label]) => {
            const active = (searchParams.branch || '') === slug;
            return (
              <Link
                key={label}
                href={slug ? `/announcements?branch=${slug}` : '/announcements'}
                className={`rounded-md border px-3 py-1.5 font-medium ${
                  active
                    ? 'border-defence-gold bg-defence-gold/15 text-defence-gold'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {items.map((a) => (
          <Link
            key={a.id}
            href={`/announcements/${a.slug}`}
            className="flex flex-col justify-between rounded-lg border border-border bg-card p-6 transition-colors hover:border-defence-gold/60"
          >
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge className={branchBadgeColor(a.branch?.slug)}>
                  {a.branch?.name || 'Tri-Service'}
                </Badge>
                <Badge variant="outline">{a.category}</Badge>
                {a.priority === 'HIGH' && <Badge variant="warning">Priority</Badge>}
              </div>
              <h2 className="font-display text-2xl font-semibold leading-snug">{a.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{a.summary}</p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(a.publishedAt)}
              </span>
              <span className="font-medium text-defence-gold">Read Full Release →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
