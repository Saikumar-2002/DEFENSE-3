import { Info } from 'lucide-react';

export function DemoNotice() {
  return (
    <div className="border-b border-defence-gold/25 bg-defence-midnight px-4 py-1.5 text-[11px] text-slate-300">
      <div className="container flex flex-wrap items-center justify-center gap-2 text-center">
        <Info className="h-3.5 w-3.5 shrink-0 text-defence-gold" />
        <span>
          <strong className="font-semibold text-defence-gold">Public Demonstration Platform:</strong>{' '}
          Fictional administrative data &amp; publicly documented information only. No classified or operational military records.
        </span>
      </div>
    </div>
  );
}
