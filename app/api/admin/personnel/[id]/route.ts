import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { personnelCategorySchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'personnel:manage');
    const body = await req.json();
    const data = personnelCategorySchema.partial().parse(body);
    const updated = await prisma.personnelCategory.update({ where: { id: params.id }, data });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.UPDATE,
      entityType: 'PERSONNEL_CATEGORY',
      entityId: updated.id,
      summary: `Updated personnel category "${updated.name}".`,
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'personnel:manage');
    const deleted = await prisma.personnelCategory.delete({ where: { id: params.id } });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.DELETE,
      entityType: 'PERSONNEL_CATEGORY',
      entityId: deleted.id,
      summary: `Deleted personnel category "${deleted.name}".`,
    });

    return apiSuccess({ id: deleted.id, deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
