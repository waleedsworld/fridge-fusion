import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UtensilsCrossed, Crown, User, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Sticky, scroll-aware glass navigation for the marketing landing page.
 * Replaces the old floating pair of buttons with a cohesive premium bar.
 */
export const MarketingNav = () => {
  const navigate = useNavigate();
  const { user, hasActiveSubscription } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const links: { label: string; id: string }[] = [
    { label: "Features", id: "features" },
    { label: "How it works", id: "process" },
    { label: "Recipes", id: "showcase" },
    { label: "Pricing", id: "pricing" },
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "glass-nav shadow-[0_8px_30px_-18px_rgba(16,80,40,0.4)]" : "bg-transparent"
      }`}
    >
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2 group"
          aria-label="Fridge-to-Feast home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-green-600 text-white shadow-md transition-transform group-hover:-rotate-6">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
            Fridge<span className="text-green-600">-to-</span>Feast
          </span>
        </button>

        {/* Center links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => scrollTo(l.id)}
              className="relative px-3.5 py-2 text-sm font-medium text-gray-600 hover:text-green-700 transition-colors rounded-full hover:bg-green-50 dark:text-gray-300 dark:hover:bg-white/5"
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {user ? (
            <Button
              onClick={() => navigate("/dashboard")}
              variant="outline"
              className={`bg-white/70 backdrop-blur flex items-center gap-1.5 ${
                hasActiveSubscription ? "border-green-300" : ""
              }`}
            >
              {hasActiveSubscription && <Crown className="h-4 w-4 text-green-600" />}
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">
                {hasActiveSubscription ? "Premium" : "Dashboard"}
              </span>
            </Button>
          ) : (
            <Button
              onClick={() => navigate("/auth")}
              variant="ghost"
              className="hidden sm:inline-flex text-gray-700 hover:text-green-700 dark:text-gray-200"
            >
              Sign in
            </Button>
          )}
          <Button
            onClick={() => (user ? navigate("/dashboard") : navigate("/auth"))}
            className="cta-glow bg-green-600 hover:bg-green-700 text-white group gap-1"
          >
            Get started
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </nav>
    </motion.header>
  );
};

export default MarketingNav;
