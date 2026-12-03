import { formatMinor } from '../../lib/money';
import type { UsageLimit } from '../../types/analytics.types';

export function UsageLimitCard({ data }: { data: UsageLimit }) {
  const pct = Math.min(100, data.usagePercentage);
  return (
    <article className="card animate-fade-up p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Usage limit</p>
        <span className="rounded-full bg-neutral-100 px-2.5 py-1 font-mono text-[11px] text-neutral-600">{pct}%</span>
      </div>
      <p className="mt-5 font-mono text-xl font-semibold tracking-tight text-ink">
        {formatMinor(data.usedMinor, data.currency)} / {formatMinor(data.limitMinor, data.currency)}
      </p>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-neutral-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${pct >= 80 ? 'bg-ink' : 'bg-neutral-800'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-neutral-500">
        {pct}% used · {formatMinor(data.remainingMinor, data.currency)} remaining this month
      </p>
    </article>
  );
}
