import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { EquipmentManager } from '@/features/dashboard/equipment-manager';

export const dynamic = 'force-dynamic';

export default async function AdminAirForcePage() {
  const user = await getCurrentUser();
  const branches = await prisma.branch.findMany({
    where: { deletedAt: null },
    orderBy: { sortOrder: 'asc' },
    select: {
      id: true,
      name: true,
      shortName: true,
      slug: true,
      equipmentCategories: { orderBy: { sortOrder: 'asc' }, select: { id: true, name: true, slug: true } },
    },
  });

  return (
    <EquipmentManager
      branches={branches}
      fixedBranchSlug="air-force"
      title="Indian Air Force Aircraft Management"
      canDelete={hasPermission(user, 'equipment:delete')}
      canPublish={hasPermission(user, 'equipment:publish')}
    />
  );
}
