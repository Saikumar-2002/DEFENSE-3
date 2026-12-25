import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: 'healthy',
      service: 'bharat-defence-portal',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[HEALTH_CHECK_ERROR]', err);
    return NextResponse.json(
      {
        status: 'degraded',
        service: 'bharat-defence-portal',
        database: 'unreachable',
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
