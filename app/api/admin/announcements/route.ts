import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { listAnnouncements } from '@/services/announcement.service';
import { logAudit } from '@/lib/audit';
import { parsePagination, slugify } from '@/lib/utils';
import { announcementSchema } from '@/validations';
import { AuditAction, ContentStatus } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'dashboard:view');
    const url = new URL(req.url);
    const { page, limit, search } = parsePagination(url.searchParams);
    const branchSlug = url.searchParams.get('branch') || undefined;
    const status = (url.searchParams.get('status') as ContentStatus) || undefined;
    const result = await listAnnouncements({ branchSlug, search, status, includeDrafts: true, page, limit });
    return apiSuccess(result.items, 200, result.meta);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'announcements:manage');
    const body = await req.json();
    const data = announcementSchema.parse(body);

    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.title);
    const exists = await prisma.announcement.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await prisma.announcement.create({
      data: {
        branchId: data.branchId || null,
        authorId: user.id,
        title: data.title,
        slug,
        category: data.category,
        summary: data.summary,
        content: data.content,
        imageUrl: data.imageUrl || null,
        priority: data.priority,
        status: data.status,
        publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
      },
      include: { branch: { select: { name: true, shortName: true, slug: true } } },
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.CREATE,
      entityType: 'ANNOUNCEMENT',
      entityId: created.id,
      summary: `Created announcement "${created.title}".`,
    });

    return apiSuccess(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
