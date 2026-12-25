import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { slugify } from '@/lib/utils';
import { personnelCategorySchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function GET() {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'personnel:manage');
    const categories = await prisma.personnelCategory.findMany({
      orderBy: [{ branchId: 'asc' }, { sortOrder: 'asc' }],
      include: {
        branch: { select: { id: true, name: true, shortName: true, slug: true } },
        ranks: { orderBy: { rankLevel: 'asc' } },
      },
    });
    return apiSuccess(categories);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'personnel:manage');
    const body = await req.json();
    const data = personnelCategorySchema.parse(body);

    const slug = data.slug ? slugify(data.slug) : slugify(data.name);
    const created = await prisma.personnelCategory.create({
      data: { ...data, slug },
      include: { branch: { select: { shortName: true } } },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.CREATE,
      entityType: 'PERSONNEL_CATEGORY',
      entityId: created.id,
      summary: `Created personnel category "${created.name}" (${created.branch.shortName}).`,
    });

    return apiSuccess(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
