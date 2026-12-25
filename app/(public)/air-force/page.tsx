import { notFound } from 'next/navigation';
import { getBranchBySlug } from '@/services/branch.service';
import { BranchShowcase } from '@/features/branch/branch-showcase';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Indian Air Force',
  description: 'Public informational portal for the Indian Air Force — heritage, aircraft categories, ranks, training, and announcements.',
};

export default async function AirForcePage() {
  const branch = await getBranchBySlug('air-force');
  if (!branch) notFound();

  return (
    <BranchShowcase
      theme="air-force"
      detailPrefix="aircraft"
      catalogueTitle="Aircraft & Rotorcraft Catalogue"
      branch={branch}
    />
  );
}
