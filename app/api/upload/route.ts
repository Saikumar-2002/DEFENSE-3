import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { getCurrentUser } from '@/lib/auth';
import { assertRole } from '@/lib/permissions';
import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAX_BYTES = (Number.parseInt(process.env.UPLOAD_MAX_SIZE_MB || '4', 10) || 4) * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    assertRole(user, ['SUPER_ADMIN', 'ADMINISTRATOR', 'CONTENT_MANAGER']);

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return apiError('INVALID_FILE', 'No image file provided.', 400);
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return apiError('UNSUPPORTED_TYPE', 'Only JPEG, PNG, and WebP images are allowed.', 400);
    }

    if (file.size > MAX_BYTES) {
      return apiError('FILE_TOO_LARGE', `File exceeds maximum allowed size (${MAX_BYTES / 1024 / 1024} MB).`, 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, fileName), buffer);

    return apiSuccess({ url: `/uploads/${fileName}`, fileName, size: file.size }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
