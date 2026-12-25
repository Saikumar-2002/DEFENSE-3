'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Anchor, Plane, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface HeroBranchCard {
  slug: string;
  name: string;
  mottoEnglish: string;
  description: string;
  heroImageUrl: string;
  equipmentCount: number;
}

const BRANCH_META: Record<string, { icon: typeof Shield; accent: string; border: string; cta: string }> = {
  army: {
    icon: Shield,
    accent: 'text-[#C8A45D]',
    border: 'hover:border-[#C8A45D]/70',
    cta: 'Explore Army',
  },
  navy: {
    icon: Anchor,
    accent: 'text-[#8EC2F5]',
    border: 'hover:border-[#8EC2F5]/70',
    cta: 'Explore Navy',
  },
  'air-force': {
    icon: Plane,
    accent: 'text-[#5C9CE6]',
    border: 'hover:border-[#5C9CE6]/70',
    cta: 'Explore Air Force',
  },
};

export function LandingHero({ branches }: { branches: HeroBranchCard[] }) {
  return (
    <section className="relative overflow-hidden bg-defence-midnight text-white">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: "url('/images/hero-unified.jpg')" }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-defence-midnight/80 via-defence-navy/75 to-defence-midnight"
        aria-hidden="true"
      />
      <div className="enterprise-grid-bg absolute inset-0 opacity-40" aria-hidden="true" />

      <div className="container relative z-10 py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-4xl text-center"
        >
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-defence-gold/35 bg-defence-navy/80 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-defence-gold">
            <Compass className="h-3.5 w-3.5" />
            Unified Public Information &amp; Administration Platform
          </div>

          <h1 className="font-display text-4xl font-bold uppercase tracking-wide text-white sm:text-6xl lg:text-[64px] lg:leading-[1.05]">
            United in Service.
            <br />
            <span className="text-defence-gold">Strong in Defence.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base text-slate-300 sm:text-lg">
            One Nation. Three Forces. One Unified Digital Platform.
          </p>

          <div className="mx-auto mt-5 flex h-1 w-28 overflow-hidden rounded-full">
            <span className="h-full w-1/3 bg-[#D97724]" />
            <span className="h-full w-1/3 bg-slate-100" />
            <span className="h-full w-1/3 bg-[#1E6B45]" />
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href="#three-forces">
                Explore Three Forces
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-slate-500/60 bg-defence-navy/40 text-white hover:bg-defence-navy"
            >
              <Link href="/about">About the Platform</Link>
            </Button>
          </div>
        </motion.div>

        <div id="three-forces" className="mt-16 grid gap-6 md:grid-cols-3">
          {branches.map((branch, idx) => {
            const meta = BRANCH_META[branch.slug] || BRANCH_META.army;
            const Icon = meta.icon;
            return (
              <motion.div
                key={branch.slug}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 * idx }}
              >
                <Link
                  href={`/${branch.slug}`}
                  className={`group relative flex h-full min-h-[340px] flex-col justify-end overflow-hidden rounded-lg border border-white/15 bg-defence-navy p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${meta.border}`}
                >
                  <img
                    src={branch.heroImageUrl}
                    alt={branch.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/25" />

                  <div className="relative z-10 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 bg-black/50 backdrop-blur-sm ${meta.accent}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-sm border border-white/15 bg-black/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-200">
                        {branch.equipmentCount} Catalogue Entries
                      </span>
                    </div>

                    <div>
                      <p className={`text-[11px] font-medium uppercase tracking-[0.2em] ${meta.accent}`}>
                        {branch.mottoEnglish}
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-wide text-white">
                        {branch.name}
                      </h2>
                    </div>

                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-300">
                      {branch.description}
                    </p>

                    <div className={`mt-2 inline-flex items-center text-xs font-semibold uppercase tracking-widest ${meta.accent}`}>
                      {meta.cta}
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
