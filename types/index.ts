export type RoleSlug = 'SUPER_ADMIN' | 'ADMINISTRATOR' | 'CONTENT_MANAGER' | 'PUBLIC_VISITOR';

export type BranchSlugKey = 'army' | 'navy' | 'air-force';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  serviceTag?: string | null;
  roles: RoleSlug[];
  permissions: string[];
  assignedBranchId?: string | null;
  assignedBranchSlug?: string | null;
}

export interface BranchSummary {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  code: string;
  motto: string;
  mottoEnglish: string;
  headquarters: string;
  foundedDate: string;
  description: string;
  themePrimary: string;
  themeAccent: string;
  heroImageUrl: string;
  emblemIcon: string;
  personnelEst: string;
  commandsCount: number;
  basesSummary: string;
  _count?: {
    equipment: number;
    announcements: number;
    galleryItems: number;
    trainingPrograms: number;
    ranks: number;
  };
}
