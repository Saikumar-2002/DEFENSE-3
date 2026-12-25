import Link from 'next/link';
import { Users, Shield, Anchor, Plane, Boxes, Megaphone, Mail, Images, ArrowRight } from 'lucide-react';
import { getAdminDashboardData } from '@/services/admin.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BranchDistributionChart, CategoryPieChart } from '@/components/charts/defence-charts';
import { formatDateTime, statusBadgeColor } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const { kpis, branchDistribution, statusDistribution, recentLogs, recentMessages } =
    await getAdminDashboardData();

  const statCards = [
    { label: 'Registered Users', value: kpis.totalUsers, icon: Users, href: '/admin/users', accent: 'text-sky-400' },
    { label: 'Army Records', value: kpis.armyRecords, icon: Shield, href: '/admin/army', accent: 'text-[#9FB887]' },
    { label: 'Navy Records', value: kpis.navyRecords, icon: Anchor, href: '/admin/navy', accent: 'text-[#8EC2F5]' },
    { label: 'Air Force Records', value: kpis.airForceRecords, icon: Plane, href: '/admin/air-force', accent: 'text-[#5C9CE6]' },
    { label: 'Equipment Entries', value: kpis.totalEquipment, icon: Boxes, href: '/admin/equipment', accent: 'text-defence-gold' },
    { label: 'Published Notices', value: kpis.publishedAnnouncements, icon: Megaphone, href: '/admin/announcements', accent: 'text-emerald-400' },
    { label: 'Gallery Assets', value: kpis.totalGallery, icon: Images, href: '/admin/gallery', accent: 'text-indigo-400' },
    { label: 'Unread Messages', value: kpis.unreadMessages, icon: Mail, href: '/admin/messages', accent: 'text-amber-400' },
  ];

  const barData = branchDistribution.map((b) => ({
    name: b.shortName,
    equipment: b.equipmentCount,
    announcements: b.announcementsCount,
    gallery: b.galleryCount,
    training: b.trainingCount,
    color: b.color,
  }));

  const pieData = branchDistribution.map((b) => ({
    name: b.name,
    value: b.totalRecords,
    color: b.color,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-defence-gold">
          Centralized Command Overview
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide">
          Administration Dashboard
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href}>
              <Card className="transition-colors hover:border-defence-gold/50">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {card.label}
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold">{card.value}</p>
                  </div>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-md bg-secondary ${card.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-lg">Branch-Wise Content Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <BranchDistributionChart data={barData} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-lg">Total Record Share by Branch</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryPieChart data={pieData} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Administrative Activity</CardTitle>
            <Link href="/admin/audit-logs" className="text-xs text-defence-gold hover:underline inline-flex items-center gap-1">
              Full Audit Log <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-start justify-between gap-4 py-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="gold" className="text-[9px]">{log.action}</Badge>
                    <span className="font-mono text-[10px] text-muted-foreground">{log.entityType}</span>
                  </div>
                  <p className="mt-1 font-medium text-foreground">{log.summary}</p>
                  <p className="text-[11px] text-muted-foreground">{log.actorEmail || 'system'}</p>
                </div>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {formatDateTime(log.createdAt)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Catalogue Status &amp; Inquiries</CardTitle>
            <Link href="/admin/messages" className="text-xs text-defence-gold hover:underline">
              Inbox →
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {statusDistribution.map((s) => (
                <div key={s.status} className="rounded-md border border-border bg-secondary/40 p-3">
                  <div className="text-[10px] uppercase text-muted-foreground">{s.status}</div>
                  <div className="font-display text-2xl font-bold">{s.count}</div>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-border pt-3">
              {recentMessages.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 text-xs">
                  <div className="truncate">
                    <div className="truncate font-semibold">{m.subject}</div>
                    <div className="text-[11px] text-muted-foreground">{m.fullName}</div>
                  </div>
                  <Badge className={statusBadgeColor(m.status)}>{m.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
