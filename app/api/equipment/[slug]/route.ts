import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';
import { getEquipmentBySlug } from '@/services/equipment.service';

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  try {
    const item = await getEquipmentBySlug(params.slug);
    if (!item) return apiError('NOT_FOUND', 'Catalogue entry not found.', 404);
    return apiSuccess(item);
  } catch (err) {
    return handleApiError(err);
  }
}
