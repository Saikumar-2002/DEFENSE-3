import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission, canManageBranch } from '@/lib/permissions';
import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { equipmentSchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'equipment:edit');

    const existing = await prisma.equipmentCatalogue.findUnique({ where: { id: params.id } });
    if (!existing || existing.deletedAt) {
      return apiError('NOT_FOUND', 'Equipment entry not found.', 404);
    }

    if (!canManageBranch(user, existing.branchId)) {
      return apiError('FORBIDDEN', 'You can only edit equipment in your assigned branch.', 403);
    }

    const body = await req.json();
    const data = equipmentSchema.partial().parse(body);

    const updated = await prisma.equipmentCatalogue.update({
      where: { id: params.id },
      data: {
        ...(data.branchId ? { branchId: data.branchId } : {}),
        ...(data.categoryId ? { categoryId: data.categoryId } : {}),
        ...(data.name ? { name: data.name } : {}),
        ...(data.designation ? { designation: data.designation } : {}),
        ...(data.originCountry ? { originCountry: data.originCountry } : {}),
        ...(data.manufacturer ? { manufacturer: data.manufacturer } : {}),
        ...(data.inductedYear !== undefined ? { inductedYear: data.inductedYear } : {}),
        ...(data.serviceStatus ? { serviceStatus: data.serviceStatus } : {}),
        ...(data.summary ? { summary: data.summary } : {}),
        ...(data.description ? { description: data.description } : {}),
        ...(data.specifications ? { specifications: data.specifications } : {}),
        ...(data.imageUrl ? { imageUrl: data.imageUrl } : {}),
        ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
        ...(data.status &&
        (user.permissions.includes('equipment:publish') || user.roles.includes('SUPER_ADMIN'))
          ? { status: data.status }
          : {}),
      },
      include: { branch: true, category: true },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.UPDATE,
      entityType: 'EQUIPMENT',
      entityId: updated.id,
      summary: `Updated equipment entry "${updated.name}".`,
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'equipment:delete');

    const existing = await prisma.equipmentCatalogue.findUnique({ where: { id: params.id } });
    if (!existing || existing.deletedAt) {
      return apiError('NOT_FOUND', 'Equipment entry not found.', 404);
    }

    if (!canManageBranch(user, existing.branchId)) {
      return apiError('FORBIDDEN', 'You can only delete equipment in your assigned branch.', 403);
    }

    await prisma.equipmentCatalogue.update({
      where: { id: params.id },
      data: { deletedAt: new Date(), status: 'ARCHIVED' },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.DELETE,
      entityType: 'EQUIPMENT',
      entityId: existing.id,
      summary: `Soft-deleted equipment entry "${existing.name}".`,
    });

    return apiSuccess({ id: existing.id, deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
