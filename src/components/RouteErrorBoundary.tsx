import { useRouteError, isRouteErrorResponse, useNavigate } from "react-router-dom";
import { ErrorFallback } from "./ErrorFallback";

/**
 * Route-level error element for React Router's data router. Without this,
 * `createBrowserRouter` renders its built-in developer error screen (stack
 * trace) when a routed page throws. This replaces that with the same friendly,
 * recoverable fallback used elsewhere in the app.
 */
export function RouteErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  // Log for diagnostics; users only see the friendly screen.
  console.error("Route error:", error);

  let title = "Something went wrong";
  let message =
    "An unexpected error interrupted the page. You can head back to the start and try again.";

  if (isRouteErrorResponse(error)) {
    title = `${error.status} ${error.statusText || "Error"}`;
    message =
      error.status === 404
        ? "We couldn't find that page. Let's get you back on track."
        : message;
  }

  return (
    <ErrorFallback
      title={title}
      message={message}
      actionLabel="Back to home"
      onAction={() => navigate("/")}
    />
  );
}

export default RouteErrorBoundary;
