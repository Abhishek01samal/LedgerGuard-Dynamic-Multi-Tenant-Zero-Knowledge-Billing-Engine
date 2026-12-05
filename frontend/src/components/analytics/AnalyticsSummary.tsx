import { formatMinor } from '../../lib/money';
import type { AnalyticsSummary as Summary } from '../../types/analytics.types';

export function AnalyticsSummary({ data }: { data: Summary }) {
  const cards = [
    { label: 'Total expenditure', value: formatMinor(data.totalExpenditure, data.currency), hint: data.currency },
    { label: 'Total transactions', value: String(data.totalTransactions), hint: 'All statuses' },
    { label: 'Success rate', value: `${data.successRate}%`, hint: `${data.successfulTransactions} completed` },
    { label: 'Failed transactions', value: String(data.failedTransactions), hint: 'Not counted in spend' },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className="card animate-fade-up overflow-hidden p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-medium text-neutral-500">{card.label}</p>
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-300" />
          </div>
          <p className="mt-5 font-mono text-2xl font-semibold tracking-tight text-ink">{card.value}</p>
          <p className="mt-2 text-xs text-neutral-400">{card.hint}</p>
        </article>
      ))}
    </div>
  );
}
