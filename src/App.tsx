
import { Suspense, lazy } from "react";
import { ThemeProvider } from "@/components/ThemeProvider"
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/sonner"
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { NotificationsProvider } from "./contexts/NotificationsContext";
import RouteFallback from "@/components/RouteFallback";

// Route-level code splitting: each page is loaded in its own chunk so the
// initial landing-page load no longer downloads dashboard-only code (charts,
// etc.). This dramatically shrinks the critical-path bundle.
const Index = lazy(() => import("@/pages/Index"));
const Auth = lazy(() => import("@/pages/Auth"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const MicronutrientTracking = lazy(() => import("@/pages/MicronutrientTracking"));
const Recipes = lazy(() => import("@/pages/Recipes"));
const ShoppingList = lazy(() => import("@/pages/ShoppingList"));
const CookMode = lazy(() => import("@/pages/CookMode"));
const Goals = lazy(() => import("@/pages/Goals"));
const Settings = lazy(() => import("@/pages/Settings"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<RouteFallback />}>{element}</Suspense>
);

// Attach a friendly route-level error element to every route so a thrown page
// lands on our recoverable fallback instead of the router's default dev screen.
const routes = [
  {
    path: "/",
    element: withSuspense(<Index />),
  },
  {
    path: "/home",
    element: withSuspense(<Index />),
  },
  {
    path: "/auth",
    element: withSuspense(<Auth />),
  },
  {
    path: "/dashboard",
    element: withSuspense(<Dashboard />),
  },
  {
    path: "/micronutrients",
    element: withSuspense(<MicronutrientTracking />),
  },
  {
    path: "/micronutrient-tracking",
    element: withSuspense(<MicronutrientTracking />),
  },
  {
    path: "/recipes",
    element: withSuspense(<Recipes />),
  },
  {
    path: "/shopping-list",
    element: withSuspense(<ShoppingList />),
  },
   {
    path: "/goals",
    element: withSuspense(<Goals />),
  },
  {
    path: "/cook",
    element: withSuspense(<CookMode />),
  },
  {
    path: "/settings",
    element: withSuspense(<Settings />),
  },
  {
    path: "*",
    element: withSuspense(<NotFound />),
  }
];

const router = createBrowserRouter(
  routes.map((route) => ({ ...route, errorElement: <RouteErrorBoundary /> }))
);

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <AuthProvider>
          <NotificationsProvider>
            <RouterProvider router={router} />
            <Toaster />
          </NotificationsProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
