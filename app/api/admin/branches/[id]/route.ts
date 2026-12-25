import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission, canManageBranch } from '@/lib/permissions';
import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { branchUpdateSchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'dashboard:view');
    if (!canManageBranch(user, params.id)) {
      return apiError('FORBIDDEN', 'You can only update your assigned branch.', 403);
    }

    const body = await req.json();
    const data = branchUpdateSchema.parse(body);

    const updated = await prisma.branch.update({
      where: { id: params.id },
      data,
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.UPDATE,
      entityType: 'BRANCH',
      entityId: updated.id,
      summary: `Updated branch "${updated.name}".`,
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'branches:manage');

    const deleted = await prisma.branch.update({
      where: { id: params.id },
      data: { deletedAt: new Date(), isPublished: false },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.DELETE,
      entityType: 'BRANCH',
      entityId: deleted.id,
      summary: `Soft-deleted branch "${deleted.name}".`,
    });

    return apiSuccess({ id: deleted.id, deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
