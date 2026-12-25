import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

const ADMIN_ALLOWED_ROLES = ['SUPER_ADMIN', 'ADMINISTRATOR', 'CONTENT_MANAGER'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin')) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET || 'bharat-defence-dev-fallback-secret-change-me-32b',
    });

    if (!token) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const roles = (token.roles as string[]) || [];
    const allowed = roles.some((r) => ADMIN_ALLOWED_ROLES.includes(r));
    if (!allowed) {
      return NextResponse.redirect(new URL('/?error=unauthorized', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
