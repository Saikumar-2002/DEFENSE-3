import prisma from '@/lib/prisma';
import { GalleryManager } from '@/features/dashboard/gallery-manager';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const [branches, categories] = await Promise.all([
    prisma.branch.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
    prisma.galleryCategory.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
  ]);
  return <GalleryManager branches={branches} categories={categories} />;
}
