import Link from 'next/link';
import { ArrowRight, Calendar, ShieldCheck, Landmark, Award, Images } from 'lucide-react';
import { getAllBranches } from '@/services/branch.service';
import { listAnnouncements } from '@/services/announcement.service';
import { listGallery } from '@/services/gallery.service';
import { LandingHero } from '@/features/public/landing-hero';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { branchBadgeColor, formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [branches, announcementsRes, galleryRes] = await Promise.all([
    getAllBranches(),
    listAnnouncements({ limit: 3 }),
    listGallery({ limit: 6 }),
  ]);

  const heroCards = branches.map((b) => ({
    slug: b.slug,
    name: b.name,
    mottoEnglish: b.mottoEnglish,
    description: b.description,
    heroImageUrl: b.heroImageUrl,
    equipmentCount: b._count.equipment,
  }));

  const totalCatalogue = branches.reduce((sum, b) => sum + b._count.equipment, 0);
  const totalTraining = branches.reduce((sum, b) => sum + b._count.trainingPrograms, 0);
  const totalRanks = branches.reduce((sum, b) => sum + b._count.ranks, 0);

  return (
    <div>
      <LandingHero branches={heroCards} />

      {/* Unified Overview Metrics */}
      <section className="border-y border-border bg-card">
        <div className="container grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
          {[
            { label: 'Service Branches', value: String(branches.length), sub: 'Army • Navy • Air Force' },
            { label: 'Public Catalogue Entries', value: String(totalCatalogue), sub: 'Informational Records' },
            { label: 'Training Institutions', value: String(totalTraining), sub: 'Academies & Colleges' },
            { label: 'Documented Ranks', value: String(totalRanks), sub: 'Public Hierarchy Guide' },
          ].map((stat) => (
            <div key={stat.label} className="border-l-2 border-defence-gold/60 pl-4">
              <div className="font-display text-3xl font-bold text-foreground sm:text-4xl">
                {stat.value}
              </div>
              <div className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-foreground/90">
                {stat.label}
              </div>
              <div className="text-[11px] text-muted-foreground">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* About Indian Armed Forces */}
      <section className="container py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-defence-gold">
              About Indian Armed Forces
            </p>
            <h2 className="font-display text-3xl font-bold uppercase tracking-wide sm:text-4xl">
              Three Domains. One Constitutional Mandate.
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              The Indian Armed Forces comprise the Indian Army, Indian Navy, and Indian Air Force—working in close institutional synergy across land, maritime, and aerospace domains. Beyond safeguarding national sovereignty, the forces serve as first responders in humanitarian assistance, disaster relief, and international peacekeeping missions.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              {[
                { icon: ShieldCheck, title: 'Joint Readiness', desc: 'Integrated heritage across tri-service academies and disaster response.' },
                { icon: Landmark, title: 'Public Governance', desc: 'Civilian-led constitutional framework and institutional transparency.' },
                { icon: Award, title: 'Tradition of Honour', desc: 'Centuries of regimental, maritime, and aviation excellence.' },
                { icon: Images, title: 'Digital Archive', desc: 'Centralized public reference catalogue for citizens and students.' },
              ].map((item) => (
                <div key={item.title} className="rounded-md border border-border bg-card p-4">
                  <item.icon className="mb-2 h-5 w-5 text-defence-gold" />
                  <h3 className="font-display text-base font-semibold">{item.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Button asChild variant="outline">
                <Link href="/about">
                  Read Full Institutional Overview
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 overflow-hidden rounded-lg border border-border">
                <img
                  src="/images/hero-unified.jpg"
                  alt="Ceremonial Indian defence dusk boulevard"
                  className="h-64 w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-lg border border-border">
                <img src="/images/army-artillery.jpg" alt="Indian Army mountain artillery" className="h-44 w-full object-cover" />
              </div>
              <div className="overflow-hidden rounded-lg border border-border">
                <img src="/images/branch-airforce.jpg" alt="Indian Air Force formation" className="h-44 w-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Defence Heritage Timeline */}
      <section className="border-y border-border bg-secondary/35 py-16">
        <div className="container">
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-defence-gold">
              Defence Heritage
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-wide sm:text-4xl">
              Milestones of Service
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            {[
              { year: '1932', title: 'Air Force Founded', desc: 'Established on 8 October 1932 with the enduring motto "Touch the Sky with Glory".' },
              { year: '1950', title: 'Republic Forces', desc: 'Reconstitution of the Indian Army (15 Jan) and Indian Navy (26 Jan) under India’s Constitution.' },
              { year: '1954', title: 'NDA Khadakwasla', desc: 'Opening of the premier joint tri-service pre-commission training academy near Pune.' },
              { year: '2022', title: 'Indigenous Milestones', desc: 'Commissioning of INS Vikrant and expanding domestic aerospace and artillery programs.' },
            ].map((m) => (
              <Card key={m.year} className="border-t-2 border-t-defence-gold">
                <CardContent className="p-5">
                  <div className="font-display text-3xl font-bold text-defence-gold">{m.year}</div>
                  <h3 className="mt-2 font-display text-lg font-semibold">{m.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{m.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Public Announcements */}
      <section className="container py-16 lg:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-defence-gold">
              Public Information Desk
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-wide">
              Latest Announcements
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/announcements">
              View All Notices
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {announcementsRes.items.map((a) => (
            <Link
              key={a.id}
              href={`/announcements/${a.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-border bg-card p-5 transition-colors hover:border-defence-gold/60"
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Badge className={branchBadgeColor(a.branch?.slug)}>
                    {a.branch?.shortName || 'Tri-Service'}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">{a.category}</span>
                </div>
                <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-defence-gold transition-colors">
                  {a.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                  {a.summary}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(a.publishedAt)}
                </span>
                <span className="font-medium text-defence-gold">Read Notice →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Defence Gallery Preview */}
      <section className="border-t border-border bg-defence-midnight py-16 text-white">
        <div className="container">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-defence-gold">
                Visual Archive
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-wide">
                Defence Gallery
              </h2>
            </div>
            <Button asChild variant="gold" size="sm">
              <Link href="/gallery">
                Open Full Gallery
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryRes.items.map((item) => (
              <Link
                key={item.id}
                href="/gallery"
                className="group relative overflow-hidden rounded-lg border border-white/10 bg-defence-navy"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <span className="text-[10px] font-medium uppercase tracking-widest text-defence-gold">
                    {item.branch?.shortName || 'Tri-Service'} • {item.category.name}
                  </span>
                  <h3 className="mt-1 font-display text-base font-semibold text-white">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
