'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { branchBadgeColor } from '@/lib/utils';

interface SearchResults {
  branches: Array<{ id: string; name: string; slug: string; description: string }>;
  equipment: Array<{
    id: string;
    name: string;
    slug: string;
    designation: string;
    summary: string;
    branch: { slug: string; shortName: string };
    category: { name: string };
  }>;
  announcements: Array<{
    id: string;
    title: string;
    slug: string;
    summary: string;
    branch: { slug: string; shortName: string } | null;
  }>;
  gallery: Array<{
    id: string;
    title: string;
    caption: string;
    imageUrl: string;
    branch: { slug: string; shortName: string } | null;
  }>;
}

export function GlobalSearchClient() {
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResults | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&branch=${encodeURIComponent(branch)}`);
        const json = await res.json();
        if (json.success) setResults(json.data);
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query, branch]);

  const detailPrefix = (slug: string) =>
    slug === 'navy' ? 'fleet' : slug === 'air-force' ? 'aircraft' : 'equipment';

  const totalHits = results
    ? results.branches.length +
      results.equipment.length +
      results.announcements.length +
      results.gallery.length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tanks, Vikrant, Tejas, heritage, academies..."
            className="h-12 pl-10 text-base"
            autoFocus
          />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-defence-gold" />
          )}
        </div>
        <select
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          className="h-12 rounded-md border border-input bg-card px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All Branches</option>
          <option value="army">Indian Army</option>
          <option value="navy">Indian Navy</option>
          <option value="air-force">Indian Air Force</option>
        </select>
      </div>

      {!results && (
        <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          Try searching for <strong className="text-foreground">Vikrant</strong>,{' '}
          <strong className="text-foreground">Arjun</strong>,{' '}
          <strong className="text-foreground">Tejas</strong>, or{' '}
          <strong className="text-foreground">Heritage</strong>.
        </div>
      )}

      {results && totalHits === 0 && (
        <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No public records matched &ldquo;{query}&rdquo;.
        </div>
      )}

      {results && results.equipment.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold uppercase">
            Equipment &amp; Fleet Catalogue ({results.equipment.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {results.equipment.map((eq) => (
              <Link
                key={eq.id}
                href={`/${eq.branch.slug}/${detailPrefix(eq.branch.slug)}/${eq.slug}`}
                className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-defence-gold/60"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Badge className={branchBadgeColor(eq.branch.slug)}>{eq.branch.shortName}</Badge>
                  <span className="text-[11px] text-muted-foreground">{eq.category.name}</span>
                </div>
                <div className="font-display text-lg font-semibold">{eq.name}</div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{eq.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {results && results.announcements.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold uppercase">
            Announcements ({results.announcements.length})
          </h2>
          <div className="space-y-2">
            {results.announcements.map((a) => (
              <Link
                key={a.id}
                href={`/announcements/${a.slug}`}
                className="block rounded-lg border border-border bg-card p-4 transition-colors hover:border-defence-gold/60"
              >
                <div className="font-display text-base font-semibold">{a.title}</div>
                <p className="mt-1 text-xs text-muted-foreground">{a.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {results && results.gallery.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold uppercase">
            Gallery ({results.gallery.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {results.gallery.map((g) => (
              <Link key={g.id} href="/gallery" className="overflow-hidden rounded-lg border border-border bg-card">
                <img src={g.imageUrl} alt={g.title} className="h-32 w-full object-cover" />
                <div className="p-3 text-xs font-semibold">{g.title}</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
