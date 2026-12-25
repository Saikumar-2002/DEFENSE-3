import { notFound } from 'next/navigation';
import { getBranchBySlug } from '@/services/branch.service';
import { BranchShowcase } from '@/features/branch/branch-showcase';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Indian Navy',
  description: 'Public informational portal for the Indian Navy — naval heritage, fleet categories, ranks, training, and announcements.',
};

export default async function NavyPage() {
  const branch = await getBranchBySlug('navy');
  if (!branch) notFound();

  return (
    <BranchShowcase
      theme="navy"
      detailPrefix="fleet"
      catalogueTitle="Naval Fleet & Aviation Catalogue"
      branch={branch}
    />
  );
}
