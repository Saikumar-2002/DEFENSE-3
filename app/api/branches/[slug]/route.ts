import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';
import { getBranchBySlug } from '@/services/branch.service';

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  try {
    const branch = await getBranchBySlug(params.slug);
    if (!branch) return apiError('NOT_FOUND', 'Defence branch not found.', 404);
    return apiSuccess(branch);
  } catch (err) {
    return handleApiError(err);
  }
}
