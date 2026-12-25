import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getAnnouncementBySlug } from '@/services/announcement.service';
import { branchBadgeColor, formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AnnouncementDetailPage({ params }: { params: { slug: string } }) {
  const item = await getAnnouncementBySlug(params.slug);
  if (!item) notFound();

  return (
    <article className="container max-w-4xl py-12 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Announcements', href: '/announcements' },
          { label: item.title },
        ]}
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={branchBadgeColor(item.branch?.slug)}>
            {item.branch?.name || 'Tri-Service'}
          </Badge>
          <Badge variant="outline">{item.category}</Badge>
          {item.priority === 'HIGH' && <Badge variant="warning">High Priority</Badge>}
        </div>

        <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl">
          {item.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            Published {formatDate(item.publishedAt)}
          </span>
          {item.author && (
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {item.author.fullName}
            </span>
          )}
        </div>
      </div>

      {item.imageUrl && (
        <div className="overflow-hidden rounded-lg border border-border">
          <img src={item.imageUrl} alt={item.title} className="h-80 w-full object-cover" />
        </div>
      )}

      <div className="rounded-lg border border-border bg-card p-6 sm:p-8 space-y-4">
        <p className="text-base font-medium leading-relaxed text-foreground">{item.summary}</p>
        <div className="h-px bg-border" />
        <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{item.content}</p>
      </div>

      <Button asChild variant="outline">
        <Link href="/announcements">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Announcements
        </Link>
      </Button>
    </article>
  );
}
