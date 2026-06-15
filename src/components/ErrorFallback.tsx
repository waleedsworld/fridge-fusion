interface ErrorFallbackProps {
  title?: string;
  message?: string;
  onAction?: () => void;
  actionLabel?: string;
}

/**
 * Shared, friendly error screen. Reused by both the top-level React
 * ErrorBoundary and React Router's route-level errorElement so a crash always
 * lands on the same recoverable UI instead of a blank or developer-only page.
 */
export function ErrorFallback({
  title = "Something went wrong",
  message = "An unexpected error interrupted the page. You can head back to the start and try again.",
  onAction,
  actionLabel = "Back to home",
}: ErrorFallbackProps) {
  const handleAction =
    onAction ??
    (() => {
      if (typeof window !== "undefined") window.location.assign("/");
    });

  return (
    <div
      role="alert"
      className="min-h-screen flex items-center justify-center bg-background px-6"
    >
      <div className="max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-foreground mb-3">{title}</h1>
        <p className="text-muted-foreground mb-6">{message}</p>
        <button
          type="button"
          onClick={handleAction}
          className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-6 py-3 font-medium min-h-[44px] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}

export default ErrorFallback;
