import { notFound } from 'next/navigation';
import { getEquipmentBySlug } from '@/services/equipment.service';
import { EquipmentDetailView } from '@/features/branch/equipment-detail-view';

export const dynamic = 'force-dynamic';

export default async function ArmyEquipmentDetailPage({ params }: { params: { slug: string } }) {
  const item = await getEquipmentBySlug(params.slug, 'army');
  if (!item) notFound();
  return <EquipmentDetailView item={item} />;
}
