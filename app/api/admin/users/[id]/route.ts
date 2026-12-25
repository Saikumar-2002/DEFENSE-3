import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { userUpdateSchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const currentUser = await getCurrentUser();
    assertPermission(currentUser, 'users:manage');

    const body = await req.json();
    const data = userUpdateSchema.parse(body);

    const updatePayload: Record<string, unknown> = {};
    if (data.fullName) updatePayload.fullName = data.fullName;
    if (data.serviceTag !== undefined) updatePayload.serviceTag = data.serviceTag || null;
    if (data.isActive !== undefined) updatePayload.isActive = data.isActive;
    if (data.password) updatePayload.passwordHash = await bcrypt.hash(data.password, 10);

    const updated = await prisma.user.update({
      where: { id: params.id },
      data: updatePayload,
      select: { id: true, email: true, fullName: true, isActive: true, serviceTag: true },
    });

    if (data.roleSlug) {
      const role = await prisma.role.findUnique({ where: { slug: data.roleSlug } });
      if (!role) return apiError('NOT_FOUND', 'Role not found.', 404);
      await prisma.userRole.deleteMany({ where: { userId: params.id } });
      await prisma.userRole.create({
        data: { userId: params.id, roleId: role.id, branchId: data.branchId || null },
      });
      await logAudit({
        userId: currentUser.id,
        actorEmail: currentUser.email,
        action: AuditAction.ROLE_CHANGE,
        entityType: 'USER',
        entityId: updated.id,
        summary: `Assigned role ${data.roleSlug} to ${updated.email}.`,
      });
    } else {
      await logAudit({
        userId: currentUser.id,
        actorEmail: currentUser.email,
        action: AuditAction.UPDATE,
        entityType: 'USER',
        entityId: updated.id,
        summary: `Updated user profile ${updated.email}.`,
      });
    }

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const currentUser = await getCurrentUser();
    assertPermission(currentUser, 'users:manage');

    if (currentUser.id === params.id) {
      return apiError('BAD_REQUEST', 'You cannot delete your own active account.', 400);
    }

    const deleted = await prisma.user.update({
      where: { id: params.id },
      data: { deletedAt: new Date(), isActive: false },
    });

    await logAudit({
      userId: currentUser.id,
      actorEmail: currentUser.email,
      action: AuditAction.DELETE,
      entityType: 'USER',
      entityId: deleted.id,
      summary: `Deactivated and soft-deleted user ${deleted.email}.`,
    });

    return apiSuccess({ id: deleted.id, deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
