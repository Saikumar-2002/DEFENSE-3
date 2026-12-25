import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-defence-midnight px-6 text-center text-white">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-defence-gold/40 bg-defence-navy">
        <ShieldAlert className="h-8 w-8 text-defence-gold" />
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-defence-gold">Error 404</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-wide sm:text-5xl">
        Sector Not Located
      </h1>
      <p className="mt-4 max-w-md text-sm text-slate-300">
        The requested public dossier or portal route could not be found. It may have been archived or moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild variant="gold">
          <Link href="/">
            <Home className="mr-2 h-4 w-4" />
            Return Home
          </Link>
        </Button>
        <Button asChild variant="outline" className="border-slate-700 text-slate-200 hover:bg-slate-800">
          <Link href="/search">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Search Portal
          </Link>
        </Button>
      </div>
    </div>
  );
}
