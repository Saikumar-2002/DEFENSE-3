import prisma from '@/lib/prisma';
import { AnnouncementsManager } from '@/features/dashboard/announcements-manager';

export const dynamic = 'force-dynamic';

export default async function AdminAnnouncementsPage() {
  const branches = await prisma.branch.findMany({
    where: { deletedAt: null },
    orderBy: { sortOrder: 'asc' },
    select: { id: true, name: true },
  });
  return <AnnouncementsManager branches={branches} />;
}
