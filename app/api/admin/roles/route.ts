import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';

export async function GET() {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'users:manage');
    const [roles, permissions] = await Promise.all([
      prisma.role.findMany({
        orderBy: { name: 'asc' },
        include: {
          rolePermissions: { include: { permission: true } },
          _count: { select: { userRoles: true } },
        },
      }),
      prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { key: 'asc' }] }),
    ]);
    return apiSuccess({ roles, permissions });
  } catch (err) {
    return handleApiError(err);
  }
}
