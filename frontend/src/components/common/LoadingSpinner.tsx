export function LoadingSpinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex animate-fade-up items-center justify-center gap-3 py-14 text-neutral-500">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent/20 border-t-accent" />
      <span className="animate-pulse text-sm">{label}</span>
    </div>
  );
}
