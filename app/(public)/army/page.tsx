import { notFound } from 'next/navigation';
import { getBranchBySlug } from '@/services/branch.service';
import { BranchShowcase } from '@/features/branch/branch-showcase';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Indian Army',
  description: 'Public informational portal for the Indian Army — heritage, ranks, equipment categories, training, and announcements.',
};

export default async function ArmyPage() {
  const branch = await getBranchBySlug('army');
  if (!branch) notFound();

  return (
    <BranchShowcase
      theme="army"
      detailPrefix="equipment"
      catalogueTitle="Equipment & Vehicle Catalogue"
      branch={branch}
    />
  );
}
