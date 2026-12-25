import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const branchUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  motto: z.string().min(2).max(150).optional(),
  mottoEnglish: z.string().min(2).max(200).optional(),
  headquarters: z.string().min(2).max(200).optional(),
  description: z.string().min(10).max(1000).optional(),
  overview: z.string().min(10).max(3000).optional(),
  heritageText: z.string().min(10).max(3000).optional(),
  orgSummary: z.string().min(10).max(3000).optional(),
  personnelEst: z.string().max(120).optional(),
  commandsCount: z.coerce.number().int().min(0).max(50).optional(),
  basesSummary: z.string().max(300).optional(),
  isPublished: z.boolean().optional(),
});

export const branchCreateSchema = z.object({
  name: z.string().min(2).max(120),
  shortName: z.string().min(2).max(50),
  slug: z.string().min(2).max(80),
  code: z.enum(['ARMY', 'NAVY', 'AIR_FORCE']),
  motto: z.string().min(2).max(150),
  mottoEnglish: z.string().min(2).max(200),
  headquarters: z.string().min(2).max(200),
  foundedDate: z.string().min(2).max(100),
  description: z.string().min(10).max(1000),
  overview: z.string().min(10).max(3000),
  heritageText: z.string().min(10).max(3000),
  orgSummary: z.string().min(10).max(3000),
  themePrimary: z.string().default('#0E2F56'),
  themeAccent: z.string().default('#C5A059'),
  heroImageUrl: z.string().min(1),
  emblemIcon: z.string().default('Shield'),
  personnelEst: z.string().default('Public Estimate'),
  commandsCount: z.coerce.number().int().min(0).default(0),
  basesSummary: z.string().default('Public Overview'),
  isPublished: z.boolean().default(true),
});

export const equipmentSchema = z.object({
  branchId: z.string().uuid('Select a valid defence branch.'),
  categoryId: z.string().uuid('Select a valid equipment category.'),
  name: z.string().min(2, 'Name is required.').max(160),
  slug: z.string().min(2).max(180).optional(),
  designation: z.string().min(2, 'Designation is required.').max(120),
  originCountry: z.string().min(2, 'Origin country is required.').max(120),
  manufacturer: z.string().min(2, 'Manufacturer is required.').max(160),
  inductedYear: z.coerce.number().int().min(1900).max(2035).optional().nullable(),
  serviceStatus: z.string().min(2).max(120).default('In Service (Public Record)'),
  summary: z.string().min(10, 'Summary must be at least 10 characters.').max(500),
  description: z.string().min(15, 'Description must be at least 15 characters.').max(4000),
  specifications: z.record(z.string(), z.string()).default({}),
  imageUrl: z.string().min(1, 'Image path or URL is required.'),
  isFeatured: z.boolean().default(false),
  status: z.enum(['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
});

export const announcementSchema = z.object({
  branchId: z.string().uuid().optional().nullable(),
  title: z.string().min(5, 'Title must be at least 5 characters.').max(200),
  slug: z.string().min(2).max(220).optional(),
  category: z.string().min(2).max(80).default('Public Release'),
  summary: z.string().min(10, 'Summary is required.').max(500),
  content: z.string().min(20, 'Content must be at least 20 characters.').max(6000),
  imageUrl: z.string().optional().nullable(),
  priority: z.enum(['STANDARD', 'HIGH']).default('STANDARD'),
  status: z.enum(['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
  publishedAt: z.string().optional().nullable(),
});

export const gallerySchema = z.object({
  branchId: z.string().uuid().optional().nullable(),
  categoryId: z.string().uuid('Select a valid gallery category.'),
  title: z.string().min(3, 'Title is required.').max(160),
  slug: z.string().min(2).max(180).optional(),
  caption: z.string().min(5, 'Caption is required.').max(500),
  imageUrl: z.string().min(1, 'Image URL is required.'),
  credit: z.string().max(160).default('Bharat Defence Public Archive (Demo)'),
  isFeatured: z.boolean().default(false),
  status: z.enum(['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
});

export const contactSchema = z.object({
  fullName: z.string().min(2, 'Full name is required.').max(120),
  email: z.string().email('Enter a valid email address.'),
  organization: z.string().max(160).optional().nullable(),
  branchTopic: z.string().max(80).optional().nullable(),
  subject: z.string().min(4, 'Subject is required.').max(200),
  message: z.string().min(15, 'Message must be at least 15 characters.').max(3000),
});

export const contactStatusSchema = z.object({
  status: z.enum(['UNREAD', 'IN_REVIEW', 'RESOLVED', 'ARCHIVED']),
  adminNotes: z.string().max(1000).optional().nullable(),
});

export const userCreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  fullName: z.string().min(2).max(120),
  serviceTag: z.string().max(40).optional().nullable(),
  roleSlug: z.enum(['SUPER_ADMIN', 'ADMINISTRATOR', 'CONTENT_MANAGER', 'PUBLIC_VISITOR']),
  branchId: z.string().uuid().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const userUpdateSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  serviceTag: z.string().max(40).optional().nullable(),
  roleSlug: z.enum(['SUPER_ADMIN', 'ADMINISTRATOR', 'CONTENT_MANAGER', 'PUBLIC_VISITOR']).optional(),
  branchId: z.string().uuid().optional().nullable(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).optional(),
});

export const personnelCategorySchema = z.object({
  branchId: z.string().uuid(),
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(120).optional(),
  description: z.string().min(10).max(1000),
  entryPaths: z.string().min(3).max(500),
  roleSummary: z.string().min(5).max(1000),
  approxShare: z.coerce.number().int().min(0).max(100).default(0),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const settingsUpdateSchema = z.object({
  settings: z.array(
    z.object({
      key: z.string().min(1),
      value: z.string().max(1000),
    }),
  ),
});
