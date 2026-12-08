import { ReceiptText, ShieldCheck, TrendingUp, TriangleAlert, type LucideIcon } from 'lucide-react';
import { formatMinor } from '../../lib/money';
import type { AnalyticsSummary as Summary } from '../../types/analytics.types';

interface Card {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tile: string;
  accent: string;
}

export function AnalyticsSummary({ data }: { data: Summary }) {
  const cards: Card[] = [
    {
      label: 'Total expenditure',
      value: formatMinor(data.totalExpenditure, data.currency),
      hint: data.currency,
      icon: TrendingUp,
      tile: 'bg-accent-soft text-accent-dark',
      accent: 'from-indigo-500 to-violet-500',
    },
    {
      label: 'Total transactions',
      value: String(data.totalTransactions),
      hint: 'All statuses',
      icon: ReceiptText,
      tile: 'bg-sky-50 text-sky-600',
      accent: 'from-sky-400 to-cyan-500',
    },
    {
      label: 'Success rate',
      value: `${data.successRate}%`,
      hint: `${data.successfulTransactions} completed`,
      icon: ShieldCheck,
      tile: 'bg-emerald-50 text-emerald-600',
      accent: 'from-emerald-400 to-teal-500',
    },
    {
      label: 'Failed transactions',
      value: String(data.failedTransactions),
      hint: 'Not counted in spend',
      icon: TriangleAlert,
      tile: 'bg-rose-50 text-rose-600',
      accent: 'from-rose-400 to-pink-500',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className="card group relative overflow-hidden p-5 sm:p-6">
          <span className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${card.accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
          <div className="flex items-start justify-between gap-3">
            <span className={`icon-tile h-10 w-10 ${card.tile}`}>
              <card.icon size={18} strokeWidth={1.9} />
            </span>
            <span className={`h-1.5 w-1.5 rounded-full bg-gradient-to-r ${card.accent}`} />
          </div>
          <p className="mt-4 text-xs font-medium text-neutral-500">{card.label}</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-ink">{card.value}</p>
          <p className="mt-2 text-xs text-neutral-400">{card.hint}</p>
        </article>
      ))}
    </div>
  );
}
