import prisma from '@/lib/prisma';

export async function getAdminDashboardData() {
  const [
    totalUsers,
    totalEquipment,
    publishedAnnouncements,
    totalGallery,
    unreadMessages,
    branches,
    equipmentByBranch,
    equipmentByStatus,
    recentLogs,
    recentMessages,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.equipmentCatalogue.count({ where: { deletedAt: null } }),
    prisma.announcement.count({ where: { deletedAt: null, status: 'PUBLISHED' } }),
    prisma.galleryItem.count({ where: { deletedAt: null } }),
    prisma.contactMessage.count({ where: { deletedAt: null, status: 'UNREAD' } }),
    prisma.branch.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            equipment: { where: { deletedAt: null } },
            announcements: { where: { deletedAt: null } },
            galleryItems: { where: { deletedAt: null } },
            trainingPrograms: { where: { deletedAt: null } },
            ranks: true,
          },
        },
      },
    }),
    prisma.equipmentCatalogue.groupBy({
      by: ['branchId'],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.equipmentCatalogue.groupBy({
      by: ['status'],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: { select: { fullName: true, email: true } } },
    }),
    prisma.contactMessage.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  const branchDistribution = branches.map((b) => {
    const eqCount = equipmentByBranch.find((e) => e.branchId === b.id)?._count._all ?? 0;
    const totalRecords =
      b._count.equipment +
      b._count.announcements +
      b._count.galleryItems +
      b._count.trainingPrograms +
      b._count.ranks;
    return {
      id: b.id,
      name: b.name,
      shortName: b.shortName,
      slug: b.slug,
      equipmentCount: eqCount,
      announcementsCount: b._count.announcements,
      galleryCount: b._count.galleryItems,
      trainingCount: b._count.trainingPrograms,
      ranksCount: b._count.ranks,
      totalRecords,
      color: b.slug === 'army' ? '#5E7A48' : b.slug === 'navy' ? '#1E5B9A' : '#4C93E3',
    };
  });

  const statusDistribution = equipmentByStatus.map((s) => ({
    status: s.status,
    count: s._count._all,
  }));

  return {
    kpis: {
      totalUsers,
      totalEquipment,
      publishedAnnouncements,
      totalGallery,
      unreadMessages,
      armyRecords: branchDistribution.find((b) => b.slug === 'army')?.totalRecords ?? 0,
      navyRecords: branchDistribution.find((b) => b.slug === 'navy')?.totalRecords ?? 0,
      airForceRecords: branchDistribution.find((b) => b.slug === 'air-force')?.totalRecords ?? 0,
    },
    branchDistribution,
    statusDistribution,
    recentLogs,
    recentMessages,
  };
}
