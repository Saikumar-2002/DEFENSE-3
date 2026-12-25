import { SessionUser, RoleSlug } from '@/types';

export const ADMIN_ROLES: RoleSlug[] = ['SUPER_ADMIN', 'ADMINISTRATOR', 'CONTENT_MANAGER'];

export function hasRole(user: SessionUser | null | undefined, roles: RoleSlug[]): boolean {
  if (!user) return false;
  return user.roles.some((r) => roles.includes(r));
}

export function hasPermission(user: SessionUser | null | undefined, permission: string): boolean {
  if (!user) return false;
  if (user.roles.includes('SUPER_ADMIN')) return true;
  return user.permissions.includes(permission);
}

export function canAccessAdmin(user: SessionUser | null | undefined): boolean {
  return hasRole(user, ADMIN_ROLES);
}

export function canManageBranch(
  user: SessionUser | null | undefined,
  branchId?: string | null,
): boolean {
  if (!user) return false;
  if (user.roles.includes('SUPER_ADMIN')) return true;
  if (!hasRole(user, ['ADMINISTRATOR', 'CONTENT_MANAGER'])) return false;
  if (!user.assignedBranchId) return true;
  return branchId === user.assignedBranchId;
}

export function assertAuthenticated(user: SessionUser | null | undefined): asserts user is SessionUser {
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
}

export function assertPermission(
  user: SessionUser | null | undefined,
  permission: string,
): asserts user is SessionUser {
  assertAuthenticated(user);
  if (!hasPermission(user, permission)) {
    throw new Error('FORBIDDEN');
  }
}

export function assertRole(
  user: SessionUser | null | undefined,
  roles: RoleSlug[],
): asserts user is SessionUser {
  assertAuthenticated(user);
  if (!hasRole(user, roles)) {
    throw new Error('FORBIDDEN');
  }
}
