import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission, canManageBranch } from '@/lib/permissions';
import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';
import { listEquipment } from '@/services/equipment.service';
import { logAudit } from '@/lib/audit';
import { parsePagination, slugify } from '@/lib/utils';
import { equipmentSchema } from '@/validations';
import { AuditAction, ContentStatus } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'dashboard:view');

    const url = new URL(req.url);
    const { page, limit, search, sort, order } = parsePagination(url.searchParams);
    const branchSlug = url.searchParams.get('branch') || undefined;
    const categorySlug = url.searchParams.get('category') || undefined;
    const statusParam = url.searchParams.get('status') as ContentStatus | null;

    const result = await listEquipment({
      branchSlug,
      branchId:
        !user.roles.includes('SUPER_ADMIN') && user.assignedBranchId && !branchSlug
          ? user.assignedBranchId
          : undefined,
      categorySlug,
      search,
      status: statusParam || undefined,
      includeDrafts: true,
      page,
      limit,
      sort,
      order,
    });

    return apiSuccess(result.items, 200, result.meta);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'equipment:create');

    const body = await req.json();
    const data = equipmentSchema.parse(body);

    if (!canManageBranch(user, data.branchId)) {
      return apiError('FORBIDDEN', 'You can only create equipment for your assigned branch.', 403);
    }

    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.name);
    const exists = await prisma.equipmentCatalogue.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    // Content managers submit for review unless they have publish rights
    const status = user.permissions.includes('equipment:publish') || user.roles.includes('SUPER_ADMIN')
      ? data.status
      : ContentStatus.PENDING_REVIEW;

    const created = await prisma.equipmentCatalogue.create({
      data: {
        branchId: data.branchId,
        categoryId: data.categoryId,
        authorId: user.id,
        name: data.name,
        slug,
        designation: data.designation,
        originCountry: data.originCountry,
        manufacturer: data.manufacturer,
        inductedYear: data.inductedYear ?? null,
        serviceStatus: data.serviceStatus,
        summary: data.summary,
        description: data.description,
        specifications: data.specifications,
        imageUrl: data.imageUrl,
        isFeatured: data.isFeatured,
        status,
      },
      include: { branch: true, category: true },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.CREATE,
      entityType: 'EQUIPMENT',
      entityId: created.id,
      summary: `Created equipment entry "${created.name}" (${created.branch.shortName}).`,
    });

    return apiSuccess(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
