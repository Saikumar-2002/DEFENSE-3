import { apiSuccess, handleApiError } from '@/lib/api-response';
import { parsePagination } from '@/lib/utils';
import { listGallery } from '@/services/gallery.service';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const { page, limit, search } = parsePagination(url.searchParams);
    const branchSlug = url.searchParams.get('branch') || undefined;
    const categorySlug = url.searchParams.get('category') || undefined;
    const result = await listGallery({ branchSlug, categorySlug, search, page, limit });
    return apiSuccess({ items: result.items, categories: result.categories }, 200, result.meta);
  } catch (err) {
    return handleApiError(err);
  }
}
