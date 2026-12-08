import { Inbox } from 'lucide-react';

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-accent/20 bg-white/60 px-6 py-14 text-center">
      <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-accent-soft text-accent-dark">
        <Inbox size={19} strokeWidth={1.8} />
      </span>
      <p className="mt-4 text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1.5 text-sm text-neutral-500">{body}</p>
    </div>
  );
}
