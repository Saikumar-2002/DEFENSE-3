import { ContentStatus, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';

export interface AnnouncementQuery {
  branchSlug?: string;
  branchId?: string;
  category?: string;
  search?: string;
  status?: ContentStatus;
  includeDrafts?: boolean;
  page?: number;
  limit?: number;
}

export async function listAnnouncements(options: AnnouncementQuery = {}) {
  const page = options.page ?? 1;
  const limit = options.limit ?? 10;
  const skip = (page - 1) * limit;

  const where: Prisma.AnnouncementWhereInput = { deletedAt: null };
  if (!options.includeDrafts) {
    where.status = ContentStatus.PUBLISHED;
  } else if (options.status) {
    where.status = options.status;
  }

  if (options.branchId) where.branchId = options.branchId;
  if (options.branchSlug) where.branch = { slug: options.branchSlug };
  if (options.category) where.category = { equals: options.category, mode: 'insensitive' };
  if (options.search) {
    where.OR = [
      { title: { contains: options.search, mode: 'insensitive' } },
      { summary: { contains: options.search, mode: 'insensitive' } },
      { content: { contains: options.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ priority: 'asc' }, { publishedAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        branch: { select: { id: true, name: true, shortName: true, slug: true } },
        author: { select: { id: true, fullName: true } },
      },
    }),
    prisma.announcement.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getAnnouncementBySlug(slug: string) {
  return prisma.announcement.findFirst({
    where: { slug, deletedAt: null, status: ContentStatus.PUBLISHED },
    include: {
      branch: { select: { id: true, name: true, shortName: true, slug: true } },
      author: { select: { id: true, fullName: true } },
    },
  });
}
