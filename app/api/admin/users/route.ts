import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { parsePagination } from '@/lib/utils';
import { userCreateSchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'users:manage');

    const url = new URL(req.url);
    const { page, limit, skip, search } = parsePagination(url.searchParams);

    const where = {
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' as const } },
              { email: { contains: search, mode: 'insensitive' as const } },
              { serviceTag: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          fullName: true,
          serviceTag: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          userRoles: {
            include: {
              role: { select: { id: true, name: true, slug: true } },
              branch: { select: { id: true, shortName: true, slug: true } },
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return apiSuccess(users, 200, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    assertPermission(currentUser, 'users:manage');

    const body = await req.json();
    const data = userCreateSchema.parse(body);

    const role = await prisma.role.findUnique({ where: { slug: data.roleSlug } });
    if (!role) return apiError('NOT_FOUND', 'Role not found.', 404);

    const passwordHash = await bcrypt.hash(data.password, 10);

    const created = await prisma.user.create({
      data: {
        email: data.email.toLowerCase().trim(),
        passwordHash,
        fullName: data.fullName,
        serviceTag: data.serviceTag || null,
        isActive: data.isActive,
        userRoles: {
          create: {
            roleId: role.id,
            branchId: data.branchId || null,
          },
        },
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        serviceTag: true,
        isActive: true,
        createdAt: true,
        userRoles: { include: { role: true, branch: true } },
      },
    });

    await logAudit({
      userId: currentUser.id,
      actorEmail: currentUser.email,
      action: AuditAction.CREATE,
      entityType: 'USER',
      entityId: created.id,
      summary: `Created user ${created.email} with role ${data.roleSlug}.`,
    });

    return apiSuccess(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
