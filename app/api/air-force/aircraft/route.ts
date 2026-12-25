import { apiSuccess, handleApiError } from '@/lib/api-response';
import { parsePagination } from '@/lib/utils';
import { listEquipment } from '@/services/equipment.service';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const { page, limit, search, sort, order } = parsePagination(url.searchParams);
    const categorySlug = url.searchParams.get('category') || undefined;
    const result = await listEquipment({
      branchSlug: 'air-force',
      categorySlug,
      search,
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
