import { Check } from 'lucide-react';
import { formatMoney } from '../../lib/money';
import type { TransactionView } from '../../types/ledger.types';

export function BillingConfirmation({
  transaction,
  replayed,
  signature,
}: {
  transaction: Pick<TransactionView, 'transactionId' | 'eventId' | 'status' | 'amount' | 'currency'>;
  replayed: boolean;
  signature?: string;
}) {
  const rows = [
    { label: 'ID', value: transaction.transactionId },
    { label: 'Event', value: transaction.eventId },
    { label: 'Status', value: transaction.status },
    { label: 'Amount', value: formatMoney(transaction.amount, transaction.currency) },
  ];

  return (
    <div className="card animate-fade-up border-accent/15 bg-gradient-to-br from-accent-soft/70 to-white p-5">
      <div className="flex items-center gap-2.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-sm">
          <Check size={14} strokeWidth={2.5} />
        </span>
        <p className="text-sm font-semibold text-ink">
          {replayed ? 'Idempotent replay — original transaction returned' : 'Transaction completed'}
        </p>
      </div>
      <dl className="mt-5 grid gap-3 font-mono text-xs">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 border-b border-line pb-2">
            <dt className="shrink-0 text-neutral-500">{row.label}</dt>
            <dd className="truncate text-right text-ink">{row.value}</dd>
          </div>
        ))}
        {signature ? (
          <div className="break-all text-[11px] leading-relaxed text-neutral-500">RSA receipt: {signature.slice(0, 48)}…</div>
        ) : null}
      </dl>
    </div>
  );
}
