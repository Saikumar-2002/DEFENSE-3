import { apiSuccess, handleApiError } from '@/lib/api-response';
import { parsePagination } from '@/lib/utils';
import { listAnnouncements } from '@/services/announcement.service';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const { page, limit, search } = parsePagination(url.searchParams);
    const branchSlug = url.searchParams.get('branch') || undefined;
    const category = url.searchParams.get('category') || undefined;
    const result = await listAnnouncements({ branchSlug, category, search, page, limit });
    return apiSuccess(result.items, 200, result.meta);
  } catch (err) {
    return handleApiError(err);
  }
}
