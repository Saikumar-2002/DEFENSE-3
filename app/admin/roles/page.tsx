import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

export default async function AdminRolesPage() {
  const user = await getCurrentUser();
  if (!hasPermission(user, 'users:manage')) redirect('/admin/dashboard');

  const roles = await prisma.role.findMany({
    orderBy: { name: 'asc' },
    include: {
      rolePermissions: { include: { permission: true } },
      _count: { select: { userRoles: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">Role Management (RBAC)</h1>
        <p className="text-xs text-muted-foreground">System role hierarchy and assigned permission matrices.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {roles.map((r) => (
          <Card key={r.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{r.name}</CardTitle>
                <Badge variant="gold">{r._count.userRoles} User(s)</Badge>
              </div>
              <CardDescription>{r.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {r.rolePermissions.map((rp) => (
                <Badge key={rp.id} variant="outline" className="font-mono text-[10px]">
                  {rp.permission.key}
                </Badge>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
