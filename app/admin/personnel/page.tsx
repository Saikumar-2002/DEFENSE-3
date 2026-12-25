import prisma from '@/lib/prisma';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { branchBadgeColor } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminPersonnelPage() {
  const categories = await prisma.personnelCategory.findMany({
    orderBy: [{ branch: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    include: {
      branch: { select: { name: true, shortName: true, slug: true } },
      ranks: { orderBy: { rankLevel: 'asc' } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          Personnel Categories &amp; Ranks
        </h1>
        <p className="text-xs text-muted-foreground">
          Public rank hierarchy across Indian Army, Navy, and Air Force.
        </p>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge className={branchBadgeColor(cat.branch.slug)}>{cat.branch.shortName}</Badge>
                  <CardTitle className="text-xl">{cat.name}</CardTitle>
                </div>
                <Badge variant="outline">{cat.ranks.length} Ranks</Badge>
              </div>
              <CardDescription>{cat.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {cat.ranks.map((r) => (
                <div key={r.id} className="rounded-md border border-border bg-secondary/40 px-3 py-1.5 text-xs">
                  <strong>{r.title}</strong>{' '}
                  <span className="font-mono text-[10px] text-muted-foreground">({r.abbreviation})</span>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
