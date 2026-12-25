import 'next-auth';
import 'next-auth/jwt';
import { RoleSlug } from '@/types';

declare module 'next-auth' {
  interface User {
    id: string;
    email: string;
    name: string;
    serviceTag?: string | null;
    roles: RoleSlug[];
    permissions: string[];
    assignedBranchId?: string | null;
    assignedBranchSlug?: string | null;
    dbSessionToken?: string;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      serviceTag?: string | null;
      roles: RoleSlug[];
      permissions: string[];
      assignedBranchId?: string | null;
      assignedBranchSlug?: string | null;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    email: string;
    name: string;
    serviceTag?: string | null;
    roles: RoleSlug[];
    permissions: string[];
    assignedBranchId?: string | null;
    assignedBranchSlug?: string | null;
    dbSessionToken?: string;
  }
}
