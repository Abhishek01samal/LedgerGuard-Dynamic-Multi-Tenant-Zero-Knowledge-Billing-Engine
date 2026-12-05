import { useQueryClient } from '@tanstack/react-query';
import { Wallet } from 'lucide-react';
import { useState } from 'react';
import { BillingConfirmation } from '../components/billing/BillingConfirmation';
import { BillingForm } from '../components/billing/BillingForm';
import { TransactionStatus } from '../components/billing/TransactionStatus';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { getErrorMessage } from '../services/api';
import { createTransaction, getReceipt } from '../services/ledger.service';
import type { CreateTransactionInput, TransactionView } from '../types/ledger.types';

function newEventId(): string {
  return `evt_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

export function Billing() {
  const queryClient = useQueryClient();
  const [eventId, setEventId] = useState(newEventId);
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    transaction: Pick<TransactionView, 'transactionId' | 'eventId' | 'status' | 'amount' | 'currency'>;
    replayed: boolean;
    signature?: string;
  } | null>(null);

  async function submit(input: CreateTransactionInput) {
    setStatus('pending');
    setError(null);
    try {
      const created = await createTransaction(input);
      let signature: string | undefined;
      try {
        signature = (await getReceipt(created.transaction.transactionId)).signature;
      } catch {
        signature = undefined;
      }
      setResult({ ...created, signature });
      setStatus('success');
      await queryClient.invalidateQueries({ queryKey: ['analytics'] });
      await queryClient.invalidateQueries({ queryKey: ['usage'] });
      await queryClient.invalidateQueries({ queryKey: ['ledger'] });
    } catch (err) {
      setStatus('error');
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="grid gap-8">
      <header>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-neutral-400">Billing</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">New transaction</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">
          Redis coordinates concurrent retries. MongoDB unique indexes and transactions are the source of truth.
        </p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="card animate-fade-up p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-neutral-100 text-ink">
              <Wallet size={18} strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-ink">Billing details</h2>
              <p className="mt-0.5 text-xs text-neutral-500">Submit a double-entry transaction</p>
            </div>
          </div>
          <div className="mt-7">
            <BillingForm
              eventId={eventId}
              submitting={status === 'pending'}
              onSubmit={submit}
              onNewKey={() => {
                setEventId(newEventId());
                setResult(null);
                setStatus('idle');
                setError(null);
              }}
            />
          </div>
        </section>
        <aside className="grid gap-4 self-start">
          <div className="card p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Status</p>
            <div className="mt-3">
              <TransactionStatus status={status} />
            </div>
          </div>
          {error ? <ErrorMessage message={error} /> : null}
          {result ? (
            <BillingConfirmation
              transaction={result.transaction}
              replayed={result.replayed}
              signature={result.signature}
            />
          ) : null}
        </aside>
      </div>
    </div>
  );
}
