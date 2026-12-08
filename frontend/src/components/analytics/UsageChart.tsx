import { Bar } from 'react-chartjs-2';
import '../../lib/chart';
import type { UsageStatsData } from '../../types/analytics.types';
import { EmptyState } from '../common/EmptyState';

export function UsageChart({ data }: { data: UsageStatsData }) {
  if (!data.points.some((p) => p.transactions > 0)) {
    return <EmptyState title="No usage in this range" body="Create billing transactions to populate this chart." />;
  }

  return (
    <div className="h-72">
      <Bar
        data={{
          labels: data.points.map((p) => p.date),
          datasets: [
            {
              label: 'Completed',
              data: data.points.map((p) => p.successful),
              backgroundColor: '#6366f1',
              borderRadius: 5,
              borderSkipped: false,
              maxBarThickness: 28,
            },
            {
              label: 'Failed',
              data: data.points.map((p) => p.failed),
              backgroundColor: '#fda4af',
              borderRadius: 5,
              borderSkipped: false,
              maxBarThickness: 28,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, pointStyle: 'circle' } } },
          scales: {
            x: { stacked: true, grid: { display: false }, border: { display: false } },
            y: {
              stacked: true,
              beginAtZero: true,
              grid: { color: 'rgba(0, 0, 0, 0.06)' },
              border: { display: false },
            },
          },
        }}
      />
    </div>
  );
}
