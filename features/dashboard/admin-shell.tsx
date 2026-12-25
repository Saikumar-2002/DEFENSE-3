'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  KeyRound,
  Shield,
  Anchor,
  Plane,
  Boxes,
  UserCheck,
  Megaphone,
  Images,
  Mail,
  ScrollText,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  UserCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { TricolorBar } from '@/components/layout/tricolor-bar';
import { SessionUser } from '@/types';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard:view' },
  { href: '/admin/army', label: 'Army Content', icon: Shield, perm: 'dashboard:view' },
  { href: '/admin/navy', label: 'Navy Content', icon: Anchor, perm: 'dashboard:view' },
  { href: '/admin/air-force', label: 'Air Force Content', icon: Plane, perm: 'dashboard:view' },
  { href: '/admin/equipment', label: 'Equipment Catalogue', icon: Boxes, perm: 'dashboard:view' },
  { href: '/admin/personnel', label: 'Personnel & Ranks', icon: UserCheck, perm: 'personnel:manage' },
  { href: '/admin/announcements', label: 'Announcements', icon: Megaphone, perm: 'announcements:manage' },
  { href: '/admin/gallery', label: 'Gallery Manager', icon: Images, perm: 'gallery:manage' },
  { href: '/admin/messages', label: 'Contact Messages', icon: Mail, perm: 'messages:manage' },
  { href: '/admin/users', label: 'User Management', icon: Users, perm: 'users:manage' },
  { href: '/admin/roles', label: 'Role Management', icon: KeyRound, perm: 'users:manage' },
  { href: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText, perm: 'audit:view' },
  { href: '/admin/settings', label: 'System Settings', icon: Settings, perm: 'settings:manage' },
  { href: '/admin/profile', label: 'My Profile', icon: UserCircle, perm: 'dashboard:view' },
];

export function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isSuperAdmin = user.roles.includes('SUPER_ADMIN');
  const visibleNav = NAV_ITEMS.filter(
    (item) => isSuperAdmin || user.permissions.includes(item.perm),
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-defence-midnight text-slate-200">
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md border border-defence-gold/50 bg-defence-navy text-defence-gold">
          <Shield className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-base font-bold uppercase tracking-wider text-white">
            Bharat Defence
          </div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-defence-gold">
            Admin Console
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleNav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-xs font-medium transition-colors',
                active
                  ? 'bg-defence-gold/15 text-defence-gold border border-defence-gold/30'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-white border border-transparent',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4 space-y-3">
        <div className="rounded-md border border-slate-800 bg-defence-navy/60 p-3">
          <div className="truncate text-xs font-semibold text-white">{user.name}</div>
          <div className="truncate text-[10px] text-slate-400">{user.email}</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {user.roles.map((r) => (
              <Badge key={r} variant="gold" className="text-[9px]">
                {r.replace('_', ' ')}
              </Badge>
            ))}
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full border-slate-700 text-slate-200 hover:bg-slate-800"
        >
          <LogOut className="mr-2 h-3.5 w-3.5" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 shadow-2xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 text-slate-300"
              aria-label="Close Sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <TricolorBar />
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open Navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Bharat Defence</span> / Central Command Portal
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link href="/">
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                Public Portal
              </Link>
            </Button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
