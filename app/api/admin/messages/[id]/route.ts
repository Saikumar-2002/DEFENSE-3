import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { contactStatusSchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'messages:manage');
    const body = await req.json();
    const data = contactStatusSchema.parse(body);

    const updated = await prisma.contactMessage.update({
      where: { id: params.id },
      data: { status: data.status, adminNotes: data.adminNotes ?? undefined },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.UPDATE,
      entityType: 'CONTACT_MESSAGE',
      entityId: updated.id,
      summary: `Marked contact message "${updated.subject}" as ${data.status}.`,
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'messages:manage');
    const deleted = await prisma.contactMessage.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    return apiSuccess({ id: deleted.id, deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
