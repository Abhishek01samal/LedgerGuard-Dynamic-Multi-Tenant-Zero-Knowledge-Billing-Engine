import { Line } from 'react-chartjs-2';
import '../../lib/chart';
import { fromMinor } from '../../lib/money';
import type { ExpenditureData } from '../../types/analytics.types';
import { EmptyState } from '../common/EmptyState';

export function ExpenditureChart({ data }: { data: ExpenditureData }) {
  const hasValues = data.points.some((p) => p.amountMinor > 0);
  if (!hasValues) {
    return <EmptyState title="No expenditure yet" body="Completed transactions in this range will appear here." />;
  }

  return (
    <div className="h-72">
      <Line
        data={{
          labels: data.points.map((p) => p.label),
          datasets: [
            {
              label: `Expenditure (${data.currency})`,
              data: data.points.map((p) => fromMinor(p.amountMinor)),
              borderColor: '#4f46e5',
              backgroundColor: 'rgba(99, 102, 241, 0.12)',
              fill: true,
              tension: 0.4,
              borderWidth: 2.5,
              pointRadius: 3,
              pointHoverRadius: 5,
              pointBackgroundColor: '#ffffff',
              pointBorderColor: '#4f46e5',
              pointBorderWidth: 2,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          interaction: { intersect: false, mode: 'index' },
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, border: { display: false } },
            y: {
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
