import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { CreateTransactionInput, Currency } from '../../types/ledger.types';

interface Props {
  eventId: string;
  submitting: boolean;
  onSubmit: (input: CreateTransactionInput) => void;
  onNewKey: () => void;
}

export function BillingForm({ eventId, submitting, onSubmit, onNewKey }: Props) {
  const [description, setDescription] = useState('Monthly subscription');
  const [amount, setAmount] = useState('1000');
  const [currency, setCurrency] = useState<Currency>('INR');
  const [debitAccount, setDebitAccount] = useState('customer_001');
  const [creditAccount, setCreditAccount] = useState('merchant_001');

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          eventId,
          description,
          amount: Number(amount),
          currency,
          debitAccount,
          creditAccount,
        });
      }}
    >
      <label className="grid gap-2 text-xs font-medium text-neutral-600">
        Idempotency key / eventId
        <div className="flex gap-2">
          <input
            readOnly
            value={eventId}
            className="field w-full font-mono text-xs text-neutral-600"
          />
          <button
            type="button"
            onClick={onNewKey}
            className="button flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs text-neutral-600 hover:border-black/25 hover:text-ink"
          >
            <RefreshCw size={13} />
            New key
          </button>
        </div>
      </label>
      <label className="grid gap-2 text-xs font-medium text-neutral-600">
        Description
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="field"
          required
        />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-medium text-neutral-600">
          Amount (major units)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="field"
            required
          />
        </label>
        <label className="grid gap-2 text-xs font-medium text-neutral-600">
          Currency
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            className="field"
          >
            <option>INR</option>
            <option>USD</option>
            <option>EUR</option>
            <option>GBP</option>
          </select>
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-medium text-neutral-600">
          Debit account
          <input
            value={debitAccount}
            onChange={(e) => setDebitAccount(e.target.value)}
            className="field font-mono text-xs"
            required
          />
        </label>
        <label className="grid gap-2 text-xs font-medium text-neutral-600">
          Credit account
          <input
            value={creditAccount}
            onChange={(e) => setCreditAccount(e.target.value)}
            className="field font-mono text-xs"
            required
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="button mt-1 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-black disabled:opacity-60"
      >
        {submitting ? 'Processing…' : 'Submit billing request'}
      </button>
      <p className="rounded-xl bg-neutral-50 px-3.5 py-3 text-xs leading-relaxed text-neutral-500">
        If the network times out after commit, retry with the same key. A new key would create a second charge.
      </p>
    </form>
  );
}
