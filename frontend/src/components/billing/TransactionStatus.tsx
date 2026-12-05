import { CircleAlert, CircleCheck, CircleDashed, Clock } from 'lucide-react';

export function TransactionStatus({ status }: { status: 'idle' | 'pending' | 'success' | 'error' }) {
  const config = {
    idle: { text: 'Ready to bill', icon: CircleDashed, tone: 'text-neutral-500' },
    pending: { text: 'Writing the ledger atomically…', icon: Clock, tone: 'text-neutral-600' },
    success: { text: 'Ledger write committed', icon: CircleCheck, tone: 'text-ink' },
    error: {
      text: 'Request failed — retry with the same idempotency key if the commit may have succeeded',
      icon: CircleAlert,
      tone: 'text-ink',
    },
  }[status];

  return (
    <div className={`flex items-start gap-2.5 text-sm ${config.tone}`}>
      <config.icon size={16} className="mt-0.5 shrink-0" />
      <span>{config.text}</span>
    </div>
  );
}
