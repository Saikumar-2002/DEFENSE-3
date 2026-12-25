'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Shield,
  Anchor,
  Plane,
  ArrowRight,
  GraduationCap,
  Calendar,
  Search,
  Award,
  Building2,
  MapPin,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CategoryPieChart } from '@/components/charts/defence-charts';
import { formatDate } from '@/lib/utils';

export interface BranchPortalProps {
  theme: 'army' | 'navy' | 'air-force';
  detailPrefix: string;
  catalogueTitle: string;
  branch: {
    name: string;
    shortName: string;
    slug: string;
    motto: string;
    mottoEnglish: string;
    headquarters: string;
    foundedDate: string;
    description: string;
    overview: string;
    heritageText: string;
    orgSummary: string;
    heroImageUrl: string;
    personnelEst: string;
    commandsCount: number;
    basesSummary: string;
    categories: Array<{ id: string; name: string; summary: string; details: string }>;
    personnelCategories: Array<{
      id: string;
      name: string;
      description: string;
      entryPaths: string;
      roleSummary: string;
      approxShare: number;
      ranks: Array<{
        id: string;
        title: string;
        abbreviation: string;
        rankLevel: number;
        insigniaDescription: string;
        equivalentNote: string | null;
        isCommissioned: boolean;
      }>;
    }>;
    equipmentCategories: Array<{
      id: string;
      name: string;
      slug: string;
      description: string;
      _count: { equipment: number };
    }>;
    equipment: Array<{
      id: string;
      name: string;
      slug: string;
      designation: string;
      originCountry: string;
      manufacturer: string;
      inductedYear: number | null;
      summary: string;
      imageUrl: string;
      isFeatured: boolean;
      category: { id: string; name: string; slug: string };
    }>;
    trainingPrograms: Array<{
      id: string;
      institution: string;
      location: string;
      programName: string;
      category: string;
      duration: string;
      establishedYr: number | null;
      description: string;
    }>;
    announcements: Array<{
      id: string;
      slug: string;
      title: string;
      category: string;
      summary: string;
      publishedAt: string | Date | null;
    }>;
    galleryItems: Array<{
      id: string;
      title: string;
      caption: string;
      imageUrl: string;
      category: { name: string };
    }>;
  };
}

const THEME_CONFIG = {
  army: {
    heroBg: 'from-[#12180F]/95 via-[#1D2618]/85 to-[#12180F]',
    accentText: 'text-[#C8A45D]',
    accentBg: 'bg-[#3A4A2F]',
    accentBorder: 'border-[#C8A45D]/40',
    pillActive: 'bg-[#3A4A2F] text-[#F4E6C3] border-[#C8A45D]/60',
    surfaceTint: 'bg-[#1D2618]/10 border-[#4E623D]/25',
    btnVariant: 'army' as const,
    icon: Shield,
    colors: ['#C8A45D', '#4E623D', '#7C9468', '#3A4A2F', '#9CA3AF'],
  },
  navy: {
    heroBg: 'from-[#040F1F]/95 via-[#081B33]/85 to-[#040F1F]',
    accentText: 'text-[#9AC2EA]',
    accentBg: 'bg-[#0E2F56]',
    accentBorder: 'border-[#9AC2EA]/40',
    pillActive: 'bg-[#0E2F56] text-white border-[#9AC2EA]/60',
    surfaceTint: 'bg-[#0E2F56]/10 border-[#1B4B82]/30',
    btnVariant: 'navy' as const,
    icon: Anchor,
    colors: ['#1E5B9A', '#5C9CE6', '#B8C7D9', '#0E2F56', '#38BDF8'],
  },
  'air-force': {
    heroBg: 'from-[#091526]/95 via-[#0F2540]/85 to-[#091526]',
    accentText: 'text-[#5C9CE6]',
    accentBg: 'bg-[#1D4E89]',
    accentBorder: 'border-[#5C9CE6]/40',
    pillActive: 'bg-[#1D4E89] text-white border-[#5C9CE6]/60',
    surfaceTint: 'bg-[#1D4E89]/10 border-[#5C9CE6]/25',
    btnVariant: 'airforce' as const,
    icon: Plane,
    colors: ['#5C9CE6', '#1D4E89', '#38BDF8', '#94A3B8', '#0EA5E9'],
  },
};

export function BranchShowcase({ theme, detailPrefix, catalogueTitle, branch }: BranchPortalProps) {
  const cfg = THEME_CONFIG[theme];
  const Icon = cfg.icon;

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRankCat, setActiveRankCat] = useState<string>(
    branch.personnelCategories[0]?.id || '',
  );

  const filteredEquipment = useMemo(() => {
    return branch.equipment.filter((item) => {
      const catMatch = selectedCategory === 'all' || item.category.slug === selectedCategory;
      const q = searchTerm.trim().toLowerCase();
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.designation.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [branch.equipment, selectedCategory, searchTerm]);

  const categoryChartData = useMemo(() => {
    return branch.equipmentCategories
      .filter((c) => c._count.equipment > 0)
      .map((c, idx) => ({
        name: c.name,
        value: c._count.equipment,
        color: cfg.colors[idx % cfg.colors.length],
      }));
  }, [branch.equipmentCategories, cfg.colors]);

  const personnelChartData = useMemo(() => {
    return branch.personnelCategories.map((pc, idx) => ({
      name: pc.name,
      value: pc.approxShare || 1,
      color: cfg.colors[idx % cfg.colors.length],
    }));
  }, [branch.personnelCategories, cfg.colors]);

  const selectedPersonnelCategory =
    branch.personnelCategories.find((p) => p.id === activeRankCat) ||
    branch.personnelCategories[0];

  return (
    <div>
      {/* Dedicated Branch Hero */}
      <section className="relative overflow-hidden bg-black text-white">
        <img
          src={branch.heroImageUrl}
          alt={branch.name}
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${cfg.heroBg}`} />

        <div className="container relative z-10 py-14 lg:py-24">
          <div className="mb-6 text-slate-300 [&_a]:text-slate-300 [&_span]:text-white">
            <Breadcrumbs items={[{ label: branch.name }]} />
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              <div className={`inline-flex items-center gap-2 rounded-sm border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] ${cfg.accentBorder} bg-black/40 ${cfg.accentText}`}>
                <Icon className="h-3.5 w-3.5" />
                {branch.motto} — {branch.mottoEnglish}
              </div>

              <h1 className="font-display text-4xl font-bold uppercase tracking-wide sm:text-6xl">
                {branch.name}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
                {branch.description}
              </p>

              <div className="flex flex-wrap gap-3 pt-3">
                <Button asChild variant={cfg.btnVariant}>
                  <a href="#catalogue">
                    Browse {catalogueTitle}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/30 bg-black/30 text-white hover:bg-white/10"
                >
                  <a href="#ranks">Ranks &amp; Structure</a>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-3 rounded-lg border border-white/15 bg-black/55 p-4 backdrop-blur-md">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Founded</div>
                <div className="mt-1 font-display text-sm font-semibold">{branch.foundedDate}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Commands</div>
                <div className="mt-1 font-display text-sm font-semibold">{branch.commandsCount} Major</div>
              </div>
              <div className="col-span-2 border-t border-white/10 pt-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Headquarters</div>
                <div className="mt-1 text-xs font-medium text-slate-200">{branch.headquarters}</div>
              </div>
              <div className="col-span-2 border-t border-white/10 pt-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Public Est. Strength</div>
                <div className={`mt-1 text-xs font-semibold ${cfg.accentText}`}>{branch.personnelEst}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Navigation */}
      <div className="sticky top-16 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="container flex gap-2 overflow-x-auto py-2.5 text-xs font-medium">
          {[
            ['#overview', 'Overview & Heritage'],
            ['#organization', 'Organization'],
            ['#ranks', 'Ranks & Personnel'],
            ['#catalogue', catalogueTitle],
            ['#training', 'Training'],
            ['#stats', 'Statistics'],
            ['#gallery', 'Gallery'],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </div>
      </div>

      {/* Overview & Heritage */}
      <section id="overview" className="container grid gap-8 py-14 lg:grid-cols-2">
        <Card className={cfg.surfaceTint}>
          <CardHeader>
            <CardTitle className="uppercase tracking-wide">Branch Overview</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            {branch.overview}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="uppercase tracking-wide">Heritage &amp; History</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            {branch.heritageText}
          </CardContent>
        </Card>
      </section>

      {/* Organization */}
      <section id="organization" className="border-y border-border bg-secondary/30 py-14">
        <div className="container space-y-6">
          <div className="max-w-3xl">
            <p className={`font-mono text-xs uppercase tracking-[0.2em] ${cfg.accentText}`}>
              Public Structural Overview
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide">
              Organizational Framework
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{branch.orgSummary}</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {branch.categories.map((cat) => (
              <Card key={cat.id}>
                <CardContent className="p-5">
                  <Building2 className={`mb-2 h-5 w-5 ${cfg.accentText}`} />
                  <h3 className="font-display text-lg font-semibold">{cat.name}</h3>
                  <p className="mt-1.5 text-xs font-medium text-foreground/90">{cat.summary}</p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{cat.details}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Ranks & Personnel Categories */}
      <section id="ranks" className="container py-14 space-y-8">
        <div>
          <p className={`font-mono text-xs uppercase tracking-[0.2em] ${cfg.accentText}`}>
            Human Capital Guide
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide">
            Personnel Categories &amp; Public Ranks
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {branch.personnelCategories.map((pc) => (
            <button
              key={pc.id}
              type="button"
              onClick={() => setActiveRankCat(pc.id)}
              className={`rounded-lg border p-5 text-left transition-all ${
                selectedPersonnelCategory?.id === pc.id
                  ? `${cfg.surfaceTint} ring-1 ring-current`
                  : 'border-border bg-card hover:bg-secondary/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">{pc.name}</h3>
                <Badge variant="outline">{pc.ranks.length} Ranks</Badge>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{pc.description}</p>
              <p className="mt-3 text-[11px] text-foreground/80">
                <strong>Entry Paths:</strong> {pc.entryPaths}
              </p>
            </button>
          ))}
        </div>

        {selectedPersonnelCategory && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{selectedPersonnelCategory.name} — Rank Hierarchy</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  {selectedPersonnelCategory.roleSummary}
                </p>
              </div>
              <Award className={`h-6 w-6 ${cfg.accentText}`} />
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-secondary/50 text-[11px] uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">Rank Title</th>
                      <th className="px-4 py-3">Abbreviation</th>
                      <th className="px-4 py-3">Public Insignia Description</th>
                      <th className="px-4 py-3">Tri-Service Equivalent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {selectedPersonnelCategory.ranks.map((r) => (
                      <tr key={r.id} className="hover:bg-secondary/30">
                        <td className="px-4 py-3 font-mono text-muted-foreground">#{r.rankLevel}</td>
                        <td className="px-4 py-3 font-semibold text-foreground">{r.title}</td>
                        <td className="px-4 py-3 font-mono">{r.abbreviation}</td>
                        <td className="px-4 py-3 text-muted-foreground">{r.insigniaDescription}</td>
                        <td className="px-4 py-3 text-muted-foreground">{r.equivalentNote || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Equipment / Fleet / Aircraft Catalogue */}
      <section id="catalogue" className="border-y border-border bg-secondary/20 py-14">
        <div className="container space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className={`font-mono text-xs uppercase tracking-[0.2em] ${cfg.accentText}`}>
                Publicly Documented Reference
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide">
                {catalogueTitle}
              </h2>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Filter ${branch.shortName.toLowerCase()} catalogue...`}
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === 'all'
                  ? cfg.pillActive
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              All Categories ({branch.equipment.length})
            </button>
            {branch.equipmentCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat.slug
                    ? cfg.pillActive
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat.name} ({cat._count.equipment})
              </button>
            ))}
          </div>

          {filteredEquipment.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
              No catalogue entries match your current filter.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredEquipment.map((item) => (
                <Link
                  key={item.id}
                  href={`/${branch.slug}/${detailPrefix}/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-defence-gold/60 hover:shadow-lg"
                >
                  <div className="relative h-44 overflow-hidden bg-muted">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <Badge className="absolute left-3 top-3 bg-black/70 text-white border-white/20">
                      {item.category.name}
                    </Badge>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                      {item.designation}
                    </div>
                    <h3 className="mt-1 font-display text-xl font-semibold group-hover:text-defence-gold transition-colors">
                      {item.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
                      <span>Origin: {item.originCountry}</span>
                      <span className={`font-semibold ${cfg.accentText}`}>Details →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Training & Education */}
      <section id="training" className="container py-14 space-y-6">
        <div>
          <p className={`font-mono text-xs uppercase tracking-[0.2em] ${cfg.accentText}`}>
            Academies &amp; Leadership
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide">
            Training &amp; Education
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {branch.trainingPrograms.map((tp) => (
            <Card key={tp.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <GraduationCap className={`h-5 w-5 shrink-0 ${cfg.accentText}`} />
                  <Badge variant="outline">{tp.category}</Badge>
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold">{tp.institution}</h3>
                  <p className="text-xs font-medium text-foreground/80">{tp.programName}</p>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{tp.description}</p>
                <div className="flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {tp.location}
                  </span>
                  <span>Est. {tp.establishedYr || '—'}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Statistics Dashboard */}
      <section id="stats" className="border-y border-border bg-secondary/25 py-14">
        <div className="container space-y-6">
          <div>
            <p className={`font-mono text-xs uppercase tracking-[0.2em] ${cfg.accentText}`}>
              Public Demonstration Analytics
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide">
              {branch.shortName} Statistics Dashboard
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Catalogue Distribution by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <CategoryPieChart data={categoryChartData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Illustrative Personnel Structure Share (%)</CardTitle>
              </CardHeader>
              <CardContent>
                <CategoryPieChart data={personnelChartData} />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Announcements & Gallery */}
      <section id="gallery" className="container py-14 space-y-12">
        {branch.announcements.length > 0 && (
          <div className="space-y-5">
            <h2 className="font-display text-3xl font-bold uppercase tracking-wide">
              {branch.shortName} News &amp; Announcements
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {branch.announcements.map((a) => (
                <Link
                  key={a.id}
                  href={`/announcements/${a.slug}`}
                  className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-defence-gold/50"
                >
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{a.category}</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(a.publishedAt)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold">{a.title}</h3>
                  <p className="mt-1.5 text-xs text-muted-foreground">{a.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-5">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl font-bold uppercase tracking-wide">
              {branch.shortName} Gallery
            </h2>
            <Button asChild variant="outline" size="sm">
              <Link href={`/gallery?branch=${branch.slug}`}>View All Photos</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {branch.galleryItems.map((g) => (
              <div key={g.id} className="overflow-hidden rounded-lg border border-border bg-card">
                <img src={g.imageUrl} alt={g.title} className="h-48 w-full object-cover" />
                <div className="p-4">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {g.category.name}
                  </div>
                  <div className="mt-1 font-display text-base font-semibold">{g.title}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{g.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
