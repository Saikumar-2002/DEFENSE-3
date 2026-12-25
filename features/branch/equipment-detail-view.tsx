import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { branchBadgeColor } from '@/lib/utils';

export interface EquipmentDetailRecord {
  name: string;
  designation: string;
  originCountry: string;
  manufacturer: string;
  inductedYear: number | null;
  serviceStatus: string;
  summary: string;
  description: string;
  specifications: unknown;
  imageUrl: string;
  branch: { name: string; shortName: string; slug: string };
  category: { name: string };
}

export function EquipmentDetailView({ item }: { item: EquipmentDetailRecord }) {
  const specs =
    item.specifications && typeof item.specifications === 'object' && !Array.isArray(item.specifications)
      ? Object.entries(item.specifications as Record<string, string>)
      : [];

  return (
    <div className="container py-12 space-y-8">
      <Breadcrumbs
        items={[
          { label: item.branch.name, href: `/${item.branch.slug}` },
          { label: item.category.name },
          { label: item.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 overflow-hidden rounded-lg border border-border bg-card">
          <img src={item.imageUrl} alt={item.name} className="h-[380px] w-full object-cover" />
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={branchBadgeColor(item.branch.slug)}>{item.branch.name}</Badge>
            <Badge variant="outline">{item.category.name}</Badge>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {item.designation}
            </p>
            <h1 className="mt-1 font-display text-4xl font-bold uppercase tracking-wide">
              {item.name}
            </h1>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">{item.summary}</p>

          <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 text-xs">
            <div>
              <div className="text-muted-foreground">Origin</div>
              <div className="mt-0.5 font-semibold">{item.originCountry}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Manufacturer</div>
              <div className="mt-0.5 font-semibold">{item.manufacturer}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Inducted Year (Public)</div>
              <div className="mt-0.5 font-semibold">{item.inductedYear || '—'}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Status</div>
              <div className="mt-0.5 font-semibold text-emerald-400">{item.serviceStatus}</div>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-md border border-defence-gold/30 bg-defence-gold/10 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-defence-gold" />
            <span>
              Educational public-record summary only. Contains no classified, operational, or tactical data.
            </span>
          </div>

          <Button asChild variant="outline">
            <Link href={`/${item.branch.slug}#catalogue`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to {item.branch.shortName} Catalogue
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Public Overview</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Publicly Documented Specifications</CardTitle>
          </CardHeader>
          <CardContent>
            {specs.length === 0 ? (
              <p className="text-xs text-muted-foreground">No additional public attributes listed.</p>
            ) : (
              <dl className="divide-y divide-border text-xs">
                {specs.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="font-medium text-muted-foreground">{k}</dt>
                    <dd className="text-right font-semibold text-foreground">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
