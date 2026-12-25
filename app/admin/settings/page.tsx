import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { redirect } from 'next/navigation';
import { SettingsManager } from '@/features/dashboard/settings-manager';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const user = await getCurrentUser();
  if (!hasPermission(user, 'settings:manage')) redirect('/admin/dashboard');

  const settings = await prisma.systemSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
  return <SettingsManager initialSettings={settings} />;
}
