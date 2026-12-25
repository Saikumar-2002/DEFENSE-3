'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Menu, Search, Shield, X, LayoutDashboard, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { TricolorBar } from '@/components/layout/tricolor-bar';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/army', label: 'Army' },
  { href: '/navy', label: 'Navy' },
  { href: '/air-force', label: 'Air Force' },
  { href: '/gallery', label: 'Defence Gallery' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  const canAdmin =
    session?.user?.roles?.some((r) =>
      ['SUPER_ADMIN', 'ADMINISTRATOR', 'CONTENT_MANAGER'].includes(r),
    ) ?? false;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <TricolorBar />
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-defence-gold/50 bg-defence-navy text-defence-gold shadow-inner">
            <Shield className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-bold tracking-wider uppercase text-foreground">
              Bharat Defence
            </div>
            <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Unified Forces Portal
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-md px-3 py-2 text-xs font-medium uppercase tracking-wider transition-colors',
                  active
                    ? 'bg-defence-gold/15 text-defence-gold'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" aria-label="Global Search">
            <Link href="/search">
              <Search className="h-4 w-4" />
            </Link>
          </Button>
          <ThemeToggle />
          {session ? (
            <Button asChild variant="gold" size="sm" className="hidden sm:inline-flex">
              <Link href={canAdmin ? '/admin/dashboard' : '/announcements'}>
                <LayoutDashboard className="mr-1.5 h-3.5 w-3.5" />
                {canAdmin ? 'Admin' : 'Portal'}
              </Link>
            </Button>
          ) : (
            <Button asChild variant="gold" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">
                <LogIn className="mr-1.5 h-3.5 w-3.5" />
                Login
              </Link>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-card lg:hidden">
          <nav className="container flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'rounded-md px-3 py-2.5 text-sm font-medium',
                    active
                      ? 'bg-defence-gold/15 text-defence-gold'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-2 border-t border-border pt-3">
              <Button asChild variant="gold" className="w-full">
                <Link href={session && canAdmin ? '/admin/dashboard' : '/login'} onClick={() => setOpen(false)}>
                  {session && canAdmin ? 'Admin Dashboard' : 'Login'}
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
