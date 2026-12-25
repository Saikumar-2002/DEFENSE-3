import { cn } from '@/lib/utils';

export function TricolorBar({ className }: { className?: string }) {
  return <div className={cn('tricolor-rule h-1 w-full', className)} aria-hidden="true" />;
}
