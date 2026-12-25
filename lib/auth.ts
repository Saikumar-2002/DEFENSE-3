import { NextAuthOptions, getServerSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { logAudit } from '@/lib/audit';
import { AuditAction } from '@prisma/client';
import { RoleSlug, SessionUser } from '@/types';
import { loginSchema } from '@/validations';

const isProduction = process.env.NODE_ENV === 'production';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || 'bharat-defence-dev-fallback-secret-change-me-32b',
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  cookies: {
    sessionToken: {
      name: isProduction ? '__Secure-bharat-defence.session-token' : 'bharat-defence.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: isProduction,
      },
    },
  },
  providers: [
    CredentialsProvider({
      name: 'Bharat Defence Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase().trim();
        const user = await prisma.user.findFirst({
          where: { email, deletedAt: null },
          include: {
            userRoles: {
              include: {
                role: {
                  include: {
                    rolePermissions: {
                      include: { permission: true },
                    },
                  },
                },
                branch: true,
              },
            },
          },
        });

        if (!user || !user.isActive) {
          await logAudit({
            actorEmail: email,
            action: AuditAction.LOGIN_FAILED,
            entityType: 'AUTH',
            summary: `Failed login attempt for unknown or inactive account (${email}).`,
          });
          return null;
        }

        const passwordMatch = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!passwordMatch) {
          await logAudit({
            userId: user.id,
            actorEmail: user.email,
            action: AuditAction.LOGIN_FAILED,
            entityType: 'AUTH',
            entityId: user.id,
            summary: `Invalid password attempt for ${user.email}.`,
          });
          return null;
        }

        const roles = user.userRoles.map((ur) => ur.role.slug as RoleSlug);
        const permissionSet = new Set<string>();
        let assignedBranchId: string | null = null;
        let assignedBranchSlug: string | null = null;

        for (const ur of user.userRoles) {
          if (ur.branch) {
            assignedBranchId = ur.branch.id;
            assignedBranchSlug = ur.branch.slug;
          }
          for (const rp of ur.role.rolePermissions) {
            permissionSet.add(rp.permission.key);
          }
        }

        const dbSessionToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await prisma.$transaction([
          prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          }),
          prisma.userSession.create({
            data: {
              userId: user.id,
              sessionToken: dbSessionToken,
              expiresAt,
            },
          }),
        ]);

        await logAudit({
          userId: user.id,
          actorEmail: user.email,
          action: AuditAction.LOGIN,
          entityType: 'AUTH',
          entityId: user.id,
          summary: `User ${user.email} signed in (${roles.join(', ')}).`,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.fullName,
          serviceTag: user.serviceTag,
          roles,
          permissions: Array.from(permissionSet),
          assignedBranchId,
          assignedBranchSlug,
          dbSessionToken,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.serviceTag = user.serviceTag;
        token.roles = user.roles;
        token.permissions = user.permissions;
        token.assignedBranchId = user.assignedBranchId;
        token.assignedBranchSlug = user.assignedBranchSlug;
        token.dbSessionToken = user.dbSessionToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.serviceTag = token.serviceTag;
        session.user.roles = token.roles || [];
        session.user.permissions = token.permissions || [];
        session.user.assignedBranchId = token.assignedBranchId;
        session.user.assignedBranchSlug = token.assignedBranchSlug;
      }
      return session;
    },
  },
  events: {
    async signOut({ token }) {
      if (token?.dbSessionToken) {
        try {
          await prisma.userSession.updateMany({
            where: { sessionToken: token.dbSessionToken, revokedAt: null },
            data: { revokedAt: new Date() },
          });
        } catch {
          // ignore signOut cleanup failures
        }
      }
      if (token?.email) {
        await logAudit({
          userId: token.id,
          actorEmail: token.email,
          action: AuditAction.LOGOUT,
          entityType: 'AUTH',
          entityId: token.id,
          summary: `User ${token.email} signed out.`,
        });
      }
    },
  },
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    serviceTag: session.user.serviceTag,
    roles: session.user.roles,
    permissions: session.user.permissions,
    assignedBranchId: session.user.assignedBranchId,
    assignedBranchSlug: session.user.assignedBranchSlug,
  };
}
