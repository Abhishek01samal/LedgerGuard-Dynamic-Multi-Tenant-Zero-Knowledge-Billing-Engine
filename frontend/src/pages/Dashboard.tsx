import { ArrowUpRight, BarChart3, ReceiptText, Wallet, type LucideIcon } from 'lucide-react';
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

interface QuickLink {
  to: string;
  title: string;
  body: string;
  icon: LucideIcon;
  tile: string;
}

export function Dashboard() {
  const { user } = useAuth();
  const from = format(startOfMonth(new Date()), 'yyyy-MM-dd');
  const to = format(new Date(), 'yyyy-MM-dd');
  const analytics = useAnalytics({ from, to, currency: 'INR' }, 'daily');
  const usage = useUsage('INR');

  const quickLinks: QuickLink[] = [
    {
      to: '/billing',
      title: 'Create a billing entry',
      body: 'Write an idempotent double-entry record',
      icon: Wallet,
      tile: 'bg-accent-soft text-accent-dark',
    },
    {
      to: '/ledger',
      title: 'Open the ledger',
      body: 'Inspect every transaction in one place',
      icon: ReceiptText,
      tile: 'bg-sky-50 text-sky-600',
    },
    {
      to: '/analytics',
      title: 'Historical analytics',
      body: 'Track spend, usage and success rates',
      icon: BarChart3,
      tile: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-accent-dark/70">Workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Operations dashboard</h1>
          <p className="mt-2 text-sm text-neutral-500">A live view of tenant billing and ledger activity.</p>
        </div>
        <span className="pill border border-accent/15 bg-white text-neutral-500 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-mint" />
          <span className="font-mono">{user?.tenantId}</span>
        </span>
      </header>
      {analytics.summary.isLoading ? <LoadingSpinner label="Loading tenant metrics" /> : null}
      {analytics.summary.error ? <ErrorMessage message={getErrorMessage(analytics.summary.error)} /> : null}
      {analytics.summary.data ? <AnalyticsSummary data={analytics.summary.data} /> : null}
      {usage.data ? <UsageLimitCard data={usage.data} /> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        {quickLinks.map((link) => (
          <Link key={link.to} to={link.to} className="card button group animate-fade-up flex items-center gap-4 p-5">
            <span className={`icon-tile h-11 w-11 shrink-0 ${link.tile}`}>
              <link.icon size={19} strokeWidth={1.9} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">{link.title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-neutral-500">{link.body}</span>
            </span>
            <ArrowUpRight
              size={18}
              className="shrink-0 text-neutral-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
