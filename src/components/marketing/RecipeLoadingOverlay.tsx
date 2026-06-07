import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScanLine, Sparkles, ChefHat, Check } from "lucide-react";

interface RecipeLoadingOverlayProps {
  open: boolean;
}

const STAGES = [
  { icon: ScanLine, label: "Scanning your ingredients" },
  { icon: Sparkles, label: "Matching flavor profiles" },
  { icon: ChefHat, label: "Plating your recipe cards" },
];

/**
 * Full-screen premium loading state shown while the AI generates a recipe.
 * Cycles through descriptive stages with an animated progress ring so the
 * ~30s wait feels intentional rather than broken.
 */
export const RecipeLoadingOverlay = ({ open }: RecipeLoadingOverlayProps) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!open) {
      setStage(0);
      return;
    }
    const id = setInterval(() => {
      setStage((s) => (s < STAGES.length - 1 ? s + 1 : s));
    }, 4200);
    return () => clearInterval(id);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-green-950/60 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.92, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", damping: 22, stiffness: 260 }}
            className="relative w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl"
          >
            {/* Animated ring */}
            <div className="relative mx-auto mb-7 h-24 w-24">
              <span className="absolute inset-0 rounded-full bg-green-400/30 animate-pulse-ring" />
              <span className="absolute inset-0 rounded-full bg-green-400/20 animate-pulse-ring [animation-delay:0.6s]" />
              <div className="absolute inset-0 rounded-full border-[3px] border-green-100" />
              <motion.div
                className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-green-600"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <ChefHat className="h-9 w-9 text-green-600" />
              </div>
            </div>

            <h3 className="font-display text-2xl font-semibold text-gray-900">
              Cooking up your recipe
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Our AI chef is working — this usually takes about 30 seconds.
            </p>

            {/* Stage checklist */}
            <div className="mt-7 space-y-3 text-left">
              {STAGES.map((s, i) => {
                const Icon = s.icon;
                const done = i < stage;
                const active = i === stage;
                return (
                  <div
                    key={s.label}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                      active ? "bg-green-50" : "bg-transparent"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                        done
                          ? "bg-green-600 text-white"
                          : active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {done ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Icon className={`h-4 w-4 ${active ? "animate-pulse" : ""}`} />
                      )}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        done || active ? "text-gray-800" : "text-gray-400"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Indeterminate progress track */}
            <div className="mt-7 h-1.5 w-full overflow-hidden rounded-full bg-green-100 shimmer-sweep">
              <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-green-500 to-emerald-400" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RecipeLoadingOverlay;
