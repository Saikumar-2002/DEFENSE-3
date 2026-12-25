import prisma from '@/lib/prisma';
import { apiError, apiSuccess, handleApiError } from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { contactSchema } from '@/validations';

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`contact:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return apiError('RATE_LIMITED', 'Too many inquiries submitted. Please try again shortly.', 429);
    }

    const body = await req.json();
    const data = contactSchema.parse(body);

    const created = await prisma.contactMessage.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        organization: data.organization || null,
        branchTopic: data.branchTopic || null,
        subject: data.subject,
        message: data.message,
      },
      select: { id: true, subject: true, status: true, createdAt: true },
    });

    return apiSuccess(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
