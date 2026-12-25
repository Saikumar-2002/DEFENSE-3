import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { GlobalSearchClient } from '@/features/public/global-search';

export const metadata = {
  title: 'Global Search',
  description: 'Search across Army, Navy, Air Force catalogues, announcements, and galleries.',
};

export default function SearchPage() {
  return (
    <div className="container max-w-5xl py-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Search' }]} />
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-defence-gold">
          Unified Index
        </p>
        <h1 className="mt-1 font-display text-4xl font-bold uppercase tracking-wide">
          Global Portal Search
        </h1>
      </div>
      <GlobalSearchClient />
    </div>
  );
}
