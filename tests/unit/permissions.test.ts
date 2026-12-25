import { describe, expect, it } from 'vitest';
import { canAccessAdmin, canManageBranch, hasPermission, hasRole } from '@/lib/permissions';
import { SessionUser } from '@/types';

const superAdmin: SessionUser = {
  id: 'u1',
  email: 'super@demo.test',
  name: 'Super Admin',
  roles: ['SUPER_ADMIN'],
  permissions: [],
};

const armyAdmin: SessionUser = {
  id: 'u2',
  email: 'army@demo.test',
  name: 'Army Admin',
  roles: ['ADMINISTRATOR'],
  permissions: ['dashboard:view', 'equipment:create', 'equipment:edit', 'equipment:delete'],
  assignedBranchId: 'branch-army',
  assignedBranchSlug: 'army',
};

const visitor: SessionUser = {
  id: 'u3',
  email: 'visitor@demo.test',
  name: 'Visitor',
  roles: ['PUBLIC_VISITOR'],
  permissions: ['public:read'],
};

describe('RBAC permissions engine', () => {
  it('grants Super Admin full access to admin and all branches', () => {
    expect(canAccessAdmin(superAdmin)).toBe(true);
    expect(hasPermission(superAdmin, 'users:manage')).toBe(true);
    expect(canManageBranch(superAdmin, 'branch-navy')).toBe(true);
  });

  it('scopes Administrator to assigned branch', () => {
    expect(canAccessAdmin(armyAdmin)).toBe(true);
    expect(canManageBranch(armyAdmin, 'branch-army')).toBe(true);
    expect(canManageBranch(armyAdmin, 'branch-navy')).toBe(false);
    expect(hasPermission(armyAdmin, 'users:manage')).toBe(false);
  });

  it('blocks Public Visitor from administrative routes', () => {
    expect(canAccessAdmin(visitor)).toBe(false);
    expect(hasRole(visitor, ['SUPER_ADMIN', 'ADMINISTRATOR'])).toBe(false);
    expect(canManageBranch(visitor, 'branch-army')).toBe(false);
  });

  it('denies unauthenticated users', () => {
    expect(canAccessAdmin(null)).toBe(false);
    expect(hasPermission(undefined, 'public:read')).toBe(false);
  });
});
