import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { listGallery } from '@/services/gallery.service';
import { logAudit } from '@/lib/audit';
import { parsePagination, slugify } from '@/lib/utils';
import { gallerySchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'dashboard:view');
    const url = new URL(req.url);
    const { page, limit, search } = parsePagination(url.searchParams);
    const branchSlug = url.searchParams.get('branch') || undefined;
    const result = await listGallery({ branchSlug, search, includeDrafts: true, page, limit });
    return apiSuccess(result, 200, result.meta);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'gallery:manage');
    const body = await req.json();
    const data = gallerySchema.parse(body);

    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.title);
    const exists = await prisma.galleryItem.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await prisma.galleryItem.create({
      data: {
        branchId: data.branchId || null,
        categoryId: data.categoryId,
        title: data.title,
        slug,
        caption: data.caption,
        imageUrl: data.imageUrl,
        credit: data.credit,
        isFeatured: data.isFeatured,
        status: data.status,
      },
      include: { branch: true, category: true },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.CREATE,
      entityType: 'GALLERY',
      entityId: created.id,
      summary: `Added gallery asset "${created.title}".`,
    });

    return apiSuccess(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
