import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { UsersManager } from '@/features/dashboard/users-manager';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!hasPermission(user, 'users:manage')) redirect('/admin/dashboard');

  const branches = await prisma.branch.findMany({
    where: { deletedAt: null },
    orderBy: { sortOrder: 'asc' },
    select: { id: true, name: true },
  });
  return <UsersManager branches={branches} />;
}
