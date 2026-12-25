import prisma from '@/lib/prisma';

export async function getAllBranches() {
  return prisma.branch.findMany({
    where: { deletedAt: null, isPublished: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      _count: {
        select: {
          equipment: { where: { deletedAt: null, status: 'PUBLISHED' } },
          announcements: { where: { deletedAt: null, status: 'PUBLISHED' } },
          galleryItems: { where: { deletedAt: null, status: 'PUBLISHED' } },
          trainingPrograms: { where: { deletedAt: null, isPublished: true } },
          ranks: true,
        },
      },
    },
  });
}

export async function getBranchBySlug(slug: string) {
  return prisma.branch.findFirst({
    where: { slug, deletedAt: null },
    include: {
      categories: { where: { isPublished: true }, orderBy: { sortOrder: 'asc' } },
      personnelCategories: {
        where: { isPublished: true },
        orderBy: { sortOrder: 'asc' },
        include: {
          ranks: { orderBy: { rankLevel: 'asc' } },
        },
      },
      ranks: {
        orderBy: { rankLevel: 'asc' },
        include: { personnelCategory: true },
      },
      equipmentCategories: {
        where: { isPublished: true },
        orderBy: { sortOrder: 'asc' },
        include: {
          _count: {
            select: {
              equipment: { where: { deletedAt: null, status: 'PUBLISHED' } },
            },
          },
        },
      },
      equipment: {
        where: { deletedAt: null, status: 'PUBLISHED' },
        orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
        include: { category: true },
      },
      trainingPrograms: {
        where: { deletedAt: null, isPublished: true },
        orderBy: { establishedYr: 'asc' },
      },
      announcements: {
        where: { deletedAt: null, status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 6,
      },
      galleryItems: {
        where: { deletedAt: null, status: 'PUBLISHED' },
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        include: { category: true },
        take: 8,
      },
    },
  });
}
