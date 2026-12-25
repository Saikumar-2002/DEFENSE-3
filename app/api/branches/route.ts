import { apiSuccess, handleApiError } from '@/lib/api-response';
import { getAllBranches } from '@/services/branch.service';

export async function GET() {
  try {
    const branches = await getAllBranches();
    return apiSuccess(branches);
  } catch (err) {
    return handleApiError(err);
  }
}
