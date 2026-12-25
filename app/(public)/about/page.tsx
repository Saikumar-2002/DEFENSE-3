import Link from 'next/link';
import { Shield, Anchor, Plane, Database, Lock, Server, Layers, ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getAllBranches } from '@/services/branch.service';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Bharat Defence',
  description: 'Overview of the fictional unified Indian Defence Forces demonstration platform and its architecture.',
};

export default async function AboutPage() {
  const branches = await getAllBranches();

  return (
    <div className="container py-12 space-y-12">
      <Breadcrumbs items={[{ label: 'About' }]} />

      <div className="max-w-3xl space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-defence-gold">
          Platform Mission
        </p>
        <h1 className="font-display text-4xl font-bold uppercase tracking-wide sm:text-5xl">
          One Unified Digital Showcase for Three Forces
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Bharat Defence is a full-stack, portfolio-grade enterprise demonstration platform designed to present publicly available, non-sensitive educational information about the Indian Army, Indian Navy, and Indian Air Force alongside a role-based administrative content management console.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {branches.map((b) => {
          const Icon = b.slug === 'army' ? Shield : b.slug === 'navy' ? Anchor : Plane;
          return (
            <Card key={b.id}>
              <CardHeader>
                <Icon className="mb-2 h-6 w-6 text-defence-gold" />
                <CardTitle>{b.name}</CardTitle>
                <p className="text-xs font-medium text-defence-gold">{b.motto} — {b.mottoEnglish}</p>
              </CardHeader>
              <CardContent className="space-y-4 text-xs text-muted-foreground">
                <p>{b.description}</p>
                <div className="border-t border-border pt-3 space-y-1">
                  <div><strong>HQ:</strong> {b.headquarters}</div>
                  <div><strong>Founded:</strong> {b.foundedDate}</div>
                  <div><strong>Public Records:</strong> {b._count.equipment} catalogue items</div>
                </div>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href={`/${b.slug}`}>
                    Visit {b.shortName} Portal
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <section className="rounded-lg border border-border bg-card p-8 space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-defence-gold">
            Enterprise Architecture
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold uppercase">
            Technology Pillars &amp; Responsible Data Policy
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Layers, title: 'Next.js App Router', desc: 'TypeScript full-stack architecture with modular branch features and reusable UI primitives.' },
            { icon: Database, title: 'PostgreSQL + Prisma', desc: 'Normalized relational schema across 17 tables with soft deletion, indexing, and seed scripts.' },
            { icon: Lock, title: 'Auth.js & RBAC', desc: 'HTTP-only sessions, bcrypt password hashing, audit trails, and server-side permission guards.' },
            { icon: Server, title: 'Docker & pgAdmin', desc: 'Containerized deployment stack with health checks, internal networking, and persistent volumes.' },
          ].map((item) => (
            <div key={item.title} className="rounded-md border border-border bg-background/60 p-4">
              <item.icon className="mb-2 h-5 w-5 text-defence-gold" />
              <h3 className="font-display text-base font-semibold">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
