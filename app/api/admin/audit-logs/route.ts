import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { parsePagination } from '@/lib/utils';
import { AuditAction } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'audit:view');
    const url = new URL(req.url);
    const { page, limit, skip, search } = parsePagination(url.searchParams);
    const action = url.searchParams.get('action') as AuditAction | null;

    const where = {
      ...(action ? { action } : {}),
      ...(search
        ? {
            OR: [
              { summary: { contains: search, mode: 'insensitive' as const } },
              { actorEmail: { contains: search, mode: 'insensitive' as const } },
              { entityType: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { fullName: true, email: true } } },
      }),
      prisma.auditLog.count({ where }),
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
