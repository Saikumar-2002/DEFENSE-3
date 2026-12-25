import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { canAccessAdmin } from '@/lib/permissions';
import { AdminShell } from '@/features/dashboard/admin-shell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login?callbackUrl=/admin/dashboard');
  if (!canAccessAdmin(user)) redirect('/?error=unauthorized');

  return <AdminShell user={user}>{children}</AdminShell>;
}
