import Link from 'next/link';
import { Shield, FileCode2, Lock } from 'lucide-react';
import { TricolorBar } from '@/components/layout/tricolor-bar';

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-defence-midnight text-slate-300">
      <div className="container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-defence-gold/40 bg-defence-navy text-defence-gold">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-wider text-white uppercase">
                Bharat Defence
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-defence-gold">
                Unified Digital Platform
              </div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            An enterprise portfolio demonstration unifying publicly available information for the Indian Army, Indian Navy, and Indian Air Force. All administrative records are fictional.
          </p>
        </div>

        <div>
          <h4 className="mb-3 font-display text-sm font-semibold uppercase tracking-widest text-white">
            Service Branches
          </h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link href="/army" className="hover:text-defence-gold transition-colors">Indian Army</Link></li>
            <li><Link href="/navy" className="hover:text-defence-gold transition-colors">Indian Navy</Link></li>
            <li><Link href="/air-force" className="hover:text-defence-gold transition-colors">Indian Air Force</Link></li>
            <li><Link href="/about" className="hover:text-defence-gold transition-colors">About Armed Forces</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-display text-sm font-semibold uppercase tracking-widest text-white">
            Public Information
          </h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link href="/announcements" className="hover:text-defence-gold transition-colors">News &amp; Announcements</Link></li>
            <li><Link href="/gallery" className="hover:text-defence-gold transition-colors">Defence Gallery</Link></li>
            <li><Link href="/search" className="hover:text-defence-gold transition-colors">Global Search</Link></li>
            <li><Link href="/contact" className="hover:text-defence-gold transition-colors">Contact Desk</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-display text-sm font-semibold uppercase tracking-widest text-white">
            Platform &amp; API
          </h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/login" className="inline-flex items-center gap-1.5 hover:text-defence-gold transition-colors">
                <Lock className="h-3.5 w-3.5" />
                Administration Login
              </Link>
            </li>
            <li>
              <Link href="/api/docs" className="inline-flex items-center gap-1.5 hover:text-defence-gold transition-colors">
                <FileCode2 className="h-3.5 w-3.5" />
                OpenAPI Specification (JSON)
              </Link>
            </li>
            <li>
              <Link href="/api/health" className="hover:text-defence-gold transition-colors">
                System Health Endpoint
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <TricolorBar className="h-0.5 opacity-80" />
      <div className="container flex flex-col items-center justify-between gap-3 py-5 text-[11px] text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} Bharat Defence (Portfolio Demonstration). Not an official Government of India website.</p>
        <p className="font-mono uppercase tracking-wider text-slate-400">
          United in Service • Strong in Defence
        </p>
      </div>
    </footer>
  );
}
