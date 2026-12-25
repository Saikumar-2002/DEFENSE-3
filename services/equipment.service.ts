import { ContentStatus, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';

export interface EquipmentQueryOptions {
  branchSlug?: string;
  branchId?: string;
  categorySlug?: string;
  categoryId?: string;
  search?: string;
  status?: ContentStatus;
  includeDrafts?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

const ALLOWED_SORTS: Record<string, string> = {
  name: 'name',
  inductedYear: 'inductedYear',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
};

export async function listEquipment(options: EquipmentQueryOptions = {}) {
  const page = options.page ?? 1;
  const limit = options.limit ?? 12;
  const skip = (page - 1) * limit;

  const where: Prisma.EquipmentCatalogueWhereInput = {
    deletedAt: null,
  };

  if (!options.includeDrafts) {
    where.status = ContentStatus.PUBLISHED;
  } else if (options.status) {
    where.status = options.status;
  }

  if (options.branchId) where.branchId = options.branchId;
  if (options.branchSlug) where.branch = { slug: options.branchSlug };
  if (options.categoryId) where.categoryId = options.categoryId;
  if (options.categorySlug) where.category = { slug: options.categorySlug };

  if (options.search) {
    where.OR = [
      { name: { contains: options.search, mode: 'insensitive' } },
      { designation: { contains: options.search, mode: 'insensitive' } },
      { manufacturer: { contains: options.search, mode: 'insensitive' } },
      { originCountry: { contains: options.search, mode: 'insensitive' } },
      { summary: { contains: options.search, mode: 'insensitive' } },
    ];
  }

  const sortField = ALLOWED_SORTS[options.sort || 'createdAt'] || 'createdAt';
  const orderBy: Prisma.EquipmentCatalogueOrderByWithRelationInput = {
    [sortField]: options.order === 'asc' ? 'asc' : 'desc',
  };

  const [items, total] = await Promise.all([
    prisma.equipmentCatalogue.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        branch: { select: { id: true, name: true, shortName: true, slug: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.equipmentCatalogue.count({ where }),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getEquipmentBySlug(slug: string, branchSlug?: string) {
  return prisma.equipmentCatalogue.findFirst({
    where: {
      slug,
      deletedAt: null,
      status: ContentStatus.PUBLISHED,
      ...(branchSlug ? { branch: { slug: branchSlug } } : {}),
    },
    include: {
      branch: true,
      category: true,
    },
  });
}
