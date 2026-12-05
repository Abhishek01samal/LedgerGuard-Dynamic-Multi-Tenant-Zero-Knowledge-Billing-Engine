import { ArrowUpRight } from 'lucide-react';
import { format, startOfMonth } from 'date-fns';
import { Link } from 'react-router-dom';
import { AnalyticsSummary } from '../components/analytics/AnalyticsSummary';
import { UsageLimitCard } from '../components/analytics/UsageLimitCard';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useAnalytics } from '../hooks/useAnalytics';
import { useUsage } from '../hooks/useUsage';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../routes/AuthContext';

export function Dashboard() {
  const { user } = useAuth();
  const from = format(startOfMonth(new Date()), 'yyyy-MM-dd');
  const to = format(new Date(), 'yyyy-MM-dd');
  const analytics = useAnalytics({ from, to, currency: 'INR' }, 'daily');
  const usage = useUsage('INR');

  const quickLinks = [
    { to: '/billing', title: 'Create a billing entry', body: 'Write an idempotent double-entry record' },
    { to: '/ledger', title: 'Open the ledger', body: 'Inspect every transaction in one place' },
    { to: '/analytics', title: 'Historical analytics', body: 'Track spend, usage and success rates' },
  ];

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-neutral-400">Workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Operations dashboard</h1>
          <p className="mt-2 text-sm text-neutral-500">A live view of tenant billing and ledger activity.</p>
        </div>
        <span className="rounded-full border border-line bg-white px-3 py-1.5 font-mono text-[11px] text-neutral-500 shadow-sm">
          {user?.tenantId}
        </span>
      </header>
      {analytics.summary.isLoading ? <LoadingSpinner label="Loading tenant metrics" /> : null}
      {analytics.summary.error ? <ErrorMessage message={getErrorMessage(analytics.summary.error)} /> : null}
      {analytics.summary.data ? <AnalyticsSummary data={analytics.summary.data} /> : null}
      {usage.data ? <UsageLimitCard data={usage.data} /> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        {quickLinks.map((link) => (
          <Link key={link.to} to={link.to} className="card button group animate-fade-up flex items-center justify-between gap-4 p-5 hover:border-black/20">
            <span>
              <span className="block text-sm font-semibold text-ink">{link.title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-neutral-500">{link.body}</span>
            </span>
            <ArrowUpRight
              size={18}
              className="shrink-0 text-neutral-400 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
