import type { Period } from '../../types/analytics.types';

interface Props {
  period: Period;
  from: string;
  to: string;
  onPeriod: (period: Period) => void;
  onFrom: (value: string) => void;
  onTo: (value: string) => void;
}

const periods: { value: Period; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function AnalyticsFilters({ period, from, to, onPeriod, onFrom, onTo }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="grid gap-2">
        <span className="text-[11px] font-medium text-neutral-500">Period</span>
        <div className="inline-flex rounded-xl border border-line bg-white p-1 shadow-sm">
          {periods.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onPeriod(option.value)}
              className={`button rounded-lg px-3.5 py-1.5 text-xs font-medium ${
                period === option.value
                  ? 'bg-accent-gradient text-white shadow-glow'
                  : 'text-neutral-500 hover:text-accent-dark'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <label className="grid gap-2 text-[11px] font-medium text-neutral-500">
        From
        <input
          type="date"
          value={from}
          onChange={(e) => onFrom(e.target.value)}
          className="field min-w-[150px]"
        />
      </label>
      <label className="grid gap-2 text-[11px] font-medium text-neutral-500">
        To
        <input
          type="date"
          value={to}
          onChange={(e) => onTo(e.target.value)}
          className="field min-w-[150px]"
        />
      </label>
    </div>
  );
}
