import { getCurrentUser } from '@/lib/auth';
import { assertPermission } from '@/lib/permissions';
import { apiSuccess, handleApiError } from '@/lib/api-response';
import { getAdminDashboardData } from '@/services/admin.service';

export async function GET() {
  try {
    const user = await getCurrentUser();
    assertPermission(user, 'dashboard:view');
    const data = await getAdminDashboardData();
    return apiSuccess(data);
  } catch (err) {
    return handleApiError(err);
  }
}
