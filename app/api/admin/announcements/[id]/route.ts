import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { announcementSchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'announcements:manage');
    const body = await req.json();
    const data = announcementSchema.partial().parse(body);

    const updated = await prisma.announcement.update({
      where: { id: params.id },
      data: {
        ...(data.branchId !== undefined ? { branchId: data.branchId || null } : {}),
        ...(data.title ? { title: data.title } : {}),
        ...(data.category ? { category: data.category } : {}),
        ...(data.summary ? { summary: data.summary } : {}),
        ...(data.content ? { content: data.content } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
        ...(data.priority ? { priority: data.priority } : {}),
        ...(data.status
          ? {
              status: data.status,
              publishedAt: data.status === 'PUBLISHED' ? new Date() : undefined,
            }
          : {}),
      },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.UPDATE,
      entityType: 'ANNOUNCEMENT',
      entityId: updated.id,
      summary: `Updated announcement "${updated.title}".`,
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'announcements:manage');

    const deleted = await prisma.announcement.update({
      where: { id: params.id },
      data: { deletedAt: new Date(), status: 'ARCHIVED' },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.DELETE,
      entityType: 'ANNOUNCEMENT',
      entityId: deleted.id,
      summary: `Soft-deleted announcement "${deleted.title}".`,
    });

    return apiSuccess({ id: deleted.id, deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
