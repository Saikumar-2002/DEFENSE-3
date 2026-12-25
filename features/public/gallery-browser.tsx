'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { branchBadgeColor } from '@/lib/utils';

export interface GalleryViewItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  credit: string;
  branch: { name: string; shortName: string; slug: string } | null;
  category: { name: string; slug: string };
}

export function GalleryBrowser({
  items,
  categories,
  initialBranch = 'all',
}: {
  items: GalleryViewItem[];
  categories: Array<{ id: string; name: string; slug: string }>;
  initialBranch?: string;
}) {
  const [branchFilter, setBranchFilter] = useState(initialBranch);
  const [catFilter, setCatFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<GalleryViewItem | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const bMatch =
        branchFilter === 'all' ||
        (branchFilter === 'tri-service' ? !item.branch : item.branch?.slug === branchFilter);
      const cMatch = catFilter === 'all' || item.category.slug === catFilter;
      const q = search.trim().toLowerCase();
      const tMatch = !q || item.title.toLowerCase().includes(q) || item.caption.toLowerCase().includes(q);
      return bMatch && cMatch && tMatch;
    });
  }, [items, branchFilter, catFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', 'All Forces'],
            ['army', 'Army'],
            ['navy', 'Navy'],
            ['air-force', 'Air Force'],
            ['tri-service', 'Tri-Service'],
          ].map(([slug, label]) => (
            <button
              key={slug}
              type="button"
              onClick={() => setBranchFilter(slug)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                branchFilter === slug
                  ? 'border-defence-gold bg-defence-gold/15 text-defence-gold'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gallery archive..."
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`rounded-sm border px-2.5 py-1 text-[11px] uppercase tracking-wider ${
            catFilter === 'all' ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground'
          }`}
        >
          All Categories
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCatFilter(c.slug)}
            className={`rounded-sm border px-2.5 py-1 text-[11px] uppercase tracking-wider ${
              catFilter === c.slug ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item)}
            className="group overflow-hidden rounded-lg border border-border bg-card text-left transition-all hover:border-defence-gold/60 hover:shadow-lg"
          >
            <div className="relative h-56 overflow-hidden bg-muted">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <Badge className={`absolute left-3 top-3 ${branchBadgeColor(item.branch?.slug)}`}>
                {item.branch?.shortName || 'Tri-Service'}
              </Badge>
            </div>
            <div className="p-4">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {item.category.name}
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold group-hover:text-defence-gold transition-colors">
                {item.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No gallery photographs matched your filter.
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-3xl">
          {active && (
            <>
              <DialogHeader>
                <div className="mb-1 flex items-center gap-2">
                  <Badge className={branchBadgeColor(active.branch?.slug)}>
                    {active.branch?.name || 'Tri-Service'}
                  </Badge>
                  <Badge variant="outline">{active.category.name}</Badge>
                </div>
                <DialogTitle>{active.title}</DialogTitle>
                <DialogDescription>{active.caption}</DialogDescription>
              </DialogHeader>
              <div className="overflow-hidden rounded-md border border-border">
                <img src={active.imageUrl} alt={active.title} className="max-h-[60vh] w-full object-cover" />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Attribution: {active.credit}</span>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" /> Close
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
