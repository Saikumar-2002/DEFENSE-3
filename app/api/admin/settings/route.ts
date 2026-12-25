import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { logAudit } from '@/lib/audit';
import { settingsUpdateSchema } from '@/validations';
import { AuditAction } from '@prisma/client';

export async function GET() {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'dashboard:view');
    const settings = await prisma.systemSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
    return apiSuccess(settings);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'settings:manage');
    const body = await req.json();
    const data = settingsUpdateSchema.parse(body);

    const results = await Promise.all(
      data.settings.map((item) =>
        prisma.systemSetting.update({
          where: { key: item.key },
          data: { value: item.value },
        }),
      ),
    );

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: AuditAction.SETTINGS_UPDATE,
      entityType: 'SYSTEM_SETTINGS',
      summary: `Updated ${results.length} system setting(s).`,
    });

    return apiSuccess(results);
  } catch (err) {
    return handleApiError(err);
  }
}
