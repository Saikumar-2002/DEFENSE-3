import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { branchCreateSchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function GET() {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'dashboard:view');
    const branches = await prisma.branch.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        equipmentCategories: { orderBy: { sortOrder: 'asc' } },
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
    });
    return apiSuccess(branches);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'branches:manage');

    const body = await req.json();
    const data = branchCreateSchema.parse(body);
    const created = await prisma.branch.create({ data });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.CREATE,
      entityType: 'BRANCH',
      entityId: created.id,
      summary: `Created branch "${created.name}".`,
    });

    return apiSuccess(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
