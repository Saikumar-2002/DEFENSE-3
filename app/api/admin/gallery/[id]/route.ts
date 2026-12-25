import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { gallerySchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'gallery:manage');
    const body = await req.json();
    const data = gallerySchema.partial().parse(body);

    const updated = await prisma.galleryItem.update({
      where: { id: params.id },
      data,
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.UPDATE,
      entityType: 'GALLERY',
      entityId: updated.id,
      summary: `Updated gallery asset "${updated.title}".`,
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'gallery:manage');

    const deleted = await prisma.galleryItem.update({
      where: { id: params.id },
      data: { deletedAt: new Date(), status: 'ARCHIVED' },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.DELETE,
      entityType: 'GALLERY',
      entityId: deleted.id,
      summary: `Soft-deleted gallery asset "${deleted.title}".`,
    });

    return apiSuccess({ id: deleted.id, deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
