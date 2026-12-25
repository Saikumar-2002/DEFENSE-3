import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { ApiResponse } from '@/types';

export function apiSuccess<T>(data: T, status = 200, meta?: ApiResponse['meta']) {
  const payload: ApiResponse<T> = { success: true, data };
  if (meta) payload.meta = meta;
  return NextResponse.json(payload, { status });
}

export function apiError(code: string, message: string, status = 400, details?: unknown) {
  const payload: ApiResponse = {
    success: false,
    error: { code, message, ...(details ? { details } : {}) },
  };
  return NextResponse.json(payload, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return apiError(
      'VALIDATION_ERROR',
      'Invalid request payload.',
      400,
      error.flatten().fieldErrors,
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return apiError('DUPLICATE_RECORD', 'A record with this unique value already exists.', 409);
    }
    if (error.code === 'P2025') {
      return apiError('NOT_FOUND', 'The requested record was not found.', 404);
    }
    if (error.code === 'P2003') {
      return apiError('FOREIGN_KEY_ERROR', 'Referenced record does not exist or is in use.', 400);
    }
  }

  if (error instanceof Error) {
    if (error.message === 'UNAUTHORIZED') {
      return apiError('UNAUTHORIZED', 'Authentication is required to access this resource.', 401);
    }
    if (error.message === 'FORBIDDEN') {
      return apiError('FORBIDDEN', 'You do not have permission to perform this action.', 403);
    }
  }

  console.error('[API_ERROR]', error);
  return apiError('INTERNAL_SERVER_ERROR', 'An unexpected server error occurred.', 500);
}
