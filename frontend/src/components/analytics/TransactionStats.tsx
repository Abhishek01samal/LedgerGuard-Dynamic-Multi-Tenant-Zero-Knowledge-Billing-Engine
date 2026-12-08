import { Doughnut } from 'react-chartjs-2';
import '../../lib/chart';
import type { TransactionStats as Stats } from '../../types/analytics.types';

export function TransactionStats({ data }: { data: Stats }) {
  return (
    <div className="grid gap-6 md:grid-cols-[180px_1fr] md:items-center">
      <div className="h-40">
        <Doughnut
          data={{
            labels: ['Completed', 'Failed', 'Pending'],
            datasets: [
              {
                data: [data.completed, data.failed, data.pending],
                backgroundColor: ['#6366f1', '#f43f5e', '#e2e8f0'],
                borderColor: '#ffffff',
                borderWidth: 3,
                hoverOffset: 6,
              },
            ],
          }}
          options={{ plugins: { legend: { display: false } }, cutout: '72%' }}
        />
      </div>
      <dl className="grid grid-cols-2 gap-4 text-sm">
        <div className="rounded-xl bg-accent-soft/40 px-3 py-2.5">
          <dt className="text-xs text-neutral-500">Completed</dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-ink">{data.completed}</dd>
        </div>
        <div className="rounded-xl bg-accent-soft/40 px-3 py-2.5">
          <dt className="text-xs text-neutral-500">Failed</dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-ink">{data.failed}</dd>
        </div>
        <div className="rounded-xl bg-accent-soft/40 px-3 py-2.5">
          <dt className="text-xs text-neutral-500">Success rate</dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-ink">{data.successRate}%</dd>
        </div>
        <div className="rounded-xl bg-accent-soft/40 px-3 py-2.5">
          <dt className="text-xs text-neutral-500">Failure rate</dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-ink">{data.failureRate}%</dd>
        </div>
      </dl>
    </div>
  );
}
