'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[APP_ERROR]', error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10">
        <AlertTriangle className="h-7 w-7 text-destructive" />
      </div>
      <h2 className="font-display text-3xl font-bold">Unable to Load Module</h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        A temporary system error interrupted this view. Please retry or check service connectivity.
      </p>
      <Button onClick={reset} className="mt-6" variant="gold">
        <RotateCcw className="mr-2 h-4 w-4" />
        Retry Operation
      </Button>
    </div>
  );
}
