import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { parsePagination } from '@/lib/utils';
import { MessageStatus } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'messages:manage');
    const url = new URL(req.url);
    const { page, limit, skip, search } = parsePagination(url.searchParams);
    const status = url.searchParams.get('status') as MessageStatus | null;

    const where = {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' as const } },
              { email: { contains: search, mode: 'insensitive' as const } },
              { subject: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.contactMessage.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.contactMessage.count({ where }),
    ]);

    return apiSuccess(items, 200, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
