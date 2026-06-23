/**
 * Accessible loading fallback shown while a lazily-loaded route chunk is
 * fetched. Announces itself to assistive technology via role="status" and
 * respects prefers-reduced-motion (the spinner animation is disabled in CSS).
 */
const RouteFallback = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground gap-4"
    >
      <div
        className="h-10 w-10 rounded-full border-4 border-muted border-t-primary animate-spin"
        aria-hidden="true"
      />
      <span className="text-sm text-muted-foreground">Loading…</span>
      <span className="sr-only">Loading page content, please wait.</span>
    </div>
  );
};

export default RouteFallback;
