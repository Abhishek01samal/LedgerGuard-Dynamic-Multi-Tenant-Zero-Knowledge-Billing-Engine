import { CircleAlert } from 'lucide-react';

export function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-black/10 bg-neutral-100 px-4 py-3 text-sm text-ink">
      <CircleAlert size={16} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
