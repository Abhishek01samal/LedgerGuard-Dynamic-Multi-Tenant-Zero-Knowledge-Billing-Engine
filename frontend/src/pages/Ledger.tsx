import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatMoney } from '../lib/money';
import { getErrorMessage } from '../services/api';
import { listTransactions } from '../services/ledger.service';

export function Ledger() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const query = useQuery({
    queryKey: ['ledger', search, status],
    queryFn: () => listTransactions({ page: 1, limit: 25, search: search || undefined, status: status || undefined }),
  });

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-neutral-400">Ledger</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Transactions</h1>
        </div>
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <div className="relative min-w-[220px] flex-1 sm:w-72">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              placeholder="Search event, id, description"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="field pl-10"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="field sm:w-40"
          >
            <option value="">All statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </header>
      {query.isLoading ? <LoadingSpinner /> : null}
      {query.error ? <ErrorMessage message={getErrorMessage(query.error)} /> : null}
      {query.data && query.data.transactions.length === 0 ? (
        <EmptyState title="No transactions" body="Bill a payment to write the first double-entry pair." />
      ) : null}
      {query.data && query.data.transactions.length > 0 ? (
        <div className="card animate-fade-up overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line bg-neutral-50/80">
                <tr>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Created</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Event</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Amount</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Status</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {query.data.transactions.map((tx) => (
                  <tr key={tx.transactionId} className="transition-colors hover:bg-neutral-50/70">
                    <td className="px-5 py-4 font-mono text-xs text-neutral-500">{new Date(tx.createdAt).toLocaleString()}</td>
                    <td className="px-5 py-4 font-mono text-xs text-ink">{tx.eventId}</td>
                    <td className="px-5 py-4 font-mono font-medium text-ink">{formatMoney(tx.amount, tx.currency)}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          tx.status === 'COMPLETED'
                            ? 'bg-neutral-100 text-ink'
                            : 'border border-line bg-white text-neutral-500'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${tx.status === 'COMPLETED' ? 'bg-ink' : 'bg-neutral-400'}`} />
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-neutral-600">{tx.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
