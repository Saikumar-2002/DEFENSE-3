import prisma from '@/lib/prisma';
import { apiSuccess, handleApiError } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = (url.searchParams.get('q') || '').trim();
    const branch = (url.searchParams.get('branch') || '').trim();

    if (!q) {
      return apiSuccess({ branches: [], equipment: [], announcements: [], gallery: [] });
    }

    const branchFilter = branch ? { branch: { slug: branch } } : {};

    const [branches, equipment, announcements, gallery] = await Promise.all([
      prisma.branch.findMany({
        where: {
          deletedAt: null,
          isPublished: true,
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { mottoEnglish: { contains: q, mode: 'insensitive' } },
          ],
        },
        select: { id: true, name: true, slug: true, description: true, heroImageUrl: true },
        take: 3,
      }),
      prisma.equipmentCatalogue.findMany({
        where: {
          deletedAt: null,
          status: 'PUBLISHED',
          ...branchFilter,
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { designation: { contains: q, mode: 'insensitive' } },
            { summary: { contains: q, mode: 'insensitive' } },
            { manufacturer: { contains: q, mode: 'insensitive' } },
          ],
        },
        include: {
          branch: { select: { slug: true, shortName: true } },
          category: { select: { name: true } },
        },
        take: 12,
      }),
      prisma.announcement.findMany({
        where: {
          deletedAt: null,
          status: 'PUBLISHED',
          ...branchFilter,
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { summary: { contains: q, mode: 'insensitive' } },
          ],
        },
        include: { branch: { select: { slug: true, shortName: true } } },
        take: 8,
      }),
      prisma.galleryItem.findMany({
        where: {
          deletedAt: null,
          status: 'PUBLISHED',
          ...branchFilter,
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { caption: { contains: q, mode: 'insensitive' } },
          ],
        },
        include: { branch: { select: { slug: true, shortName: true } } },
        take: 8,
      }),
    ]);

    return apiSuccess({ branches, equipment, announcements, gallery });
  } catch (err) {
    return handleApiError(err);
  }
}
