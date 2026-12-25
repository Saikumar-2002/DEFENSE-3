import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { listGallery } from '@/services/gallery.service';
import { GalleryBrowser } from '@/features/public/gallery-browser';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Defence Gallery',
  description: 'Curated illustrative public archive showcasing Army, Navy, and Air Force imagery.',
};

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: { branch?: string };
}) {
  const { items, categories } = await listGallery({ limit: 50 });

  return (
    <div className="container py-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Defence Gallery' }]} />
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-defence-gold">
          Public Visual Archive
        </p>
        <h1 className="mt-1 font-display text-4xl font-bold uppercase tracking-wide">
          Defence Gallery
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Illustrative, non-sensitive editorial imagery celebrating the Indian Army, Indian Navy, and Indian Air Force.
        </p>
      </div>
      <GalleryBrowser
        items={items}
        categories={categories}
        initialBranch={searchParams.branch || 'all'}
      />
    </div>
  );
}
