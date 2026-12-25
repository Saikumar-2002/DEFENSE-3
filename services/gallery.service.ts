import { ContentStatus, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';

export interface GalleryQuery {
  branchSlug?: string;
  categorySlug?: string;
  search?: string;
  includeDrafts?: boolean;
  page?: number;
  limit?: number;
}

export async function listGallery(options: GalleryQuery = {}) {
  const page = options.page ?? 1;
  const limit = options.limit ?? 24;
  const skip = (page - 1) * limit;

  const where: Prisma.GalleryItemWhereInput = { deletedAt: null };
  if (!options.includeDrafts) where.status = ContentStatus.PUBLISHED;
  if (options.branchSlug) where.branch = { slug: options.branchSlug };
  if (options.categorySlug) where.category = { slug: options.categorySlug };
  if (options.search) {
    where.OR = [
      { title: { contains: options.search, mode: 'insensitive' } },
      { caption: { contains: options.search, mode: 'insensitive' } },
    ];
  }

  const [items, total, categories] = await Promise.all([
    prisma.galleryItem.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      include: {
        branch: { select: { id: true, name: true, shortName: true, slug: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.galleryItem.count({ where }),
    prisma.galleryCategory.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);

  return {
    items,
    categories,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}
