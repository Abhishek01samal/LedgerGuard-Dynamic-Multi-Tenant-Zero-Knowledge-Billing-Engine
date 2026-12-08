import { Gauge } from 'lucide-react';
import { formatMinor } from '../../lib/money';
import type { UsageLimit } from '../../types/analytics.types';

export function UsageLimitCard({ data }: { data: UsageLimit }) {
  const pct = Math.min(100, data.usagePercentage);
  const bar =
    pct >= 80
      ? 'from-rose-500 to-orange-500'
      : pct >= 50
        ? 'from-amber-400 to-orange-500'
        : 'bg-accent-gradient';

  return (
    <article className="card animate-fade-up p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="icon-tile h-8 w-8 bg-accent-soft text-accent-dark">
            <Gauge size={16} strokeWidth={1.9} />
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Usage limit</p>
        </div>
        <span className="rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[11px] text-accent-dark">{pct}%</span>
      </div>
      <p className="mt-5 font-mono text-xl font-semibold tracking-tight text-ink">
        {formatMinor(data.usedMinor, data.currency)} / {formatMinor(data.limitMinor, data.currency)}
      </p>
      <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-neutral-100">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${bar} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-neutral-500">
        {pct}% used · {formatMinor(data.remainingMinor, data.currency)} remaining this month
      </p>
    </article>
  );
}
