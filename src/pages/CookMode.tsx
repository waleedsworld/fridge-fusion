import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Timer as TimerIcon,
  X,
  Lightbulb,
  LightbulbOff,
  Check,
} from "lucide-react";
import { detectTimer, formatClock, playChime } from "@/lib/cook-timers";

interface CookRecipe {
  title: string;
  ingredients: string[];
  steps: string[];
  image_url?: string | null;
}

// Shown when Cook Mode is opened directly (e.g. from a shared link) with no
// recipe handed in via router state, so the experience is never empty.
const DEMO_RECIPE: CookRecipe = {
  title: "Garlic Butter Weeknight Pasta",
  ingredients: [
    "200g spaghetti",
    "3 tbsp butter",
    "4 garlic cloves, thinly sliced",
    "1/2 tsp chilli flakes",
    "Handful of parsley, chopped",
    "Parmesan, to serve",
  ],
  steps: [
    "Bring a large pot of salted water to a boil, then cook the spaghetti for 9 minutes until al dente.",
    "Meanwhile, melt the butter in a pan over low heat and gently fry the garlic for 2 minutes until fragrant — do not let it brown.",
    "Stir the chilli flakes into the butter and cook for 30 seconds.",
    "Drain the pasta, reserving a splash of the cooking water, then toss it through the garlic butter for 1 minute.",
    "Take off the heat, fold through the parsley, and finish with plenty of parmesan. Serve immediately.",
  ],
};

// Minimal Screen Wake Lock typing (not yet in all lib.dom versions).
interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (t: string, cb: () => void) => void;
}

export default function CookMode() {
  const navigate = useNavigate();
  const location = useLocation();
  const recipe = (location.state as { recipe?: CookRecipe } | null)?.recipe ?? DEMO_RECIPE;
  const isDemo = !(location.state as { recipe?: CookRecipe } | null)?.recipe;

  const steps = recipe.steps?.length ? recipe.steps : ["No steps were provided for this recipe."];
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState<boolean[]>(() => steps.map(() => false));

  const step = steps[index];
  const detected = useMemo(() => detectTimer(step), [step]);

  // ---- Countdown timer state (per-step) --------------------------------
  const [remaining, setRemaining] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const rafDeadline = useRef<number | null>(null);

  const resetTimer = useCallback(() => {
    setRunning(false);
    rafDeadline.current = null;
    setRemaining(detected ? detected.seconds : null);
  }, [detected]);

  // Reset the timer whenever we move to a new step.
  useEffect(() => {
    resetTimer();
  }, [resetTimer]);

  useEffect(() => {
    if (!running || remaining == null) return;
    if (rafDeadline.current == null) {
      rafDeadline.current = Date.now() + remaining * 1000;
    }
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.round(((rafDeadline.current as number) - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        setRunning(false);
        rafDeadline.current = null;
        playChime();
        if ("vibrate" in navigator) navigator.vibrate?.([200, 100, 200]);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running, remaining]);

  const toggleTimer = () => {
    if (remaining == null) return;
    if (remaining <= 0) {
      resetTimer();
      setRunning(true);
      rafDeadline.current = Date.now() + (detected?.seconds ?? 0) * 1000;
      return;
    }
    if (running) {
      setRunning(false);
      rafDeadline.current = null; // recompute deadline from remaining on resume
    } else {
      rafDeadline.current = Date.now() + remaining * 1000;
      setRunning(true);
    }
  };

  // ---- Screen Wake Lock ------------------------------------------------
  const wakeRef = useRef<WakeLockSentinelLike | null>(null);
  const [wakeOn, setWakeOn] = useState(false);
  const wakeSupported = typeof navigator !== "undefined" && "wakeLock" in navigator;

  const requestWake = useCallback(async () => {
    try {
      const anyNav = navigator as unknown as {
        wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> };
      };
      if (!anyNav.wakeLock) return;
      const sentinel = await anyNav.wakeLock.request("screen");
      wakeRef.current = sentinel;
      sentinel.addEventListener("release", () => setWakeOn(false));
      setWakeOn(true);
    } catch {
      setWakeOn(false);
    }
  }, []);

  const releaseWake = useCallback(async () => {
    try {
      await wakeRef.current?.release();
    } catch {
      /* ignore */
    }
    wakeRef.current = null;
    setWakeOn(false);
  }, []);

  const toggleWake = () => (wakeOn ? releaseWake() : requestWake());

  // Re-acquire the wake lock when returning to the tab.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && wakeOn && !wakeRef.current) requestWake();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      releaseWake();
    };
  }, [wakeOn, requestWake, releaseWake]);

  // ---- Navigation ------------------------------------------------------
  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => Math.min(steps.length - 1, Math.max(0, i + dir)));
    },
    [steps.length]
  );

  const markDone = () => {
    setDone((d) => {
      const next = [...d];
      next[index] = true;
      return next;
    });
    if (index < steps.length - 1) go(1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") navigate(-1);
      else if (e.key === " " && detected) {
        e.preventDefault();
        toggleTimer();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go, detected, running, remaining]);

  const completedCount = done.filter(Boolean).length;
  const isLast = index === steps.length - 1;
  const allDone = completedCount === steps.length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2 min-w-0">
          <ChefHat className="h-6 w-6 text-primary shrink-0" />
          <div className="min-w-0">
            <h1 className="text-base font-semibold truncate">{recipe.title}</h1>
            <p className="text-xs text-muted-foreground">Cook Mode</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {wakeSupported && (
            <Button
              variant={wakeOn ? "default" : "ghost"}
              size="icon"
              onClick={toggleWake}
              title={wakeOn ? "Screen will stay awake" : "Keep screen awake"}
              aria-label="Toggle keep screen awake"
            >
              {wakeOn ? <Lightbulb className="h-5 w-5" /> : <LightbulbOff className="h-5 w-5" />}
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Exit cook mode">
            <X className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Progress */}
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
          <span>
            Step {index + 1} of {steps.length}
          </span>
          <span>{completedCount} done</span>
        </div>
        <Progress value={((index + 1) / steps.length) * 100} className="h-2" />
      </div>

      {/* Main step */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8 text-center">
        {isDemo && (
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <ChefHat className="h-3.5 w-3.5" /> Sample recipe
          </span>
        )}
        <div
          className={`mb-6 flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold ${
            done[index] ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
          }`}
        >
          {done[index] ? <Check className="h-6 w-6" /> : index + 1}
        </div>
        <p className="max-w-2xl text-2xl leading-relaxed sm:text-3xl">{step}</p>

        {detected && remaining != null && (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-6 py-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TimerIcon className="h-4 w-4" /> Timer for "{detected.match}"
            </div>
            <div
              className={`font-mono text-5xl tabular-nums ${
                remaining === 0 ? "text-primary" : ""
              }`}
              aria-live="polite"
            >
              {formatClock(remaining)}
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={toggleTimer} className="gap-1.5">
                {remaining === 0 ? (
                  <>
                    <RotateCcw className="h-4 w-4" /> Restart
                  </>
                ) : running ? (
                  <>
                    <Pause className="h-4 w-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> Start
                  </>
                )}
              </Button>
              {running || remaining !== detected.seconds ? (
                <Button variant="outline" size="icon" onClick={resetTimer} aria-label="Reset timer">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
          </div>
        )}
      </main>

      {/* Bottom controls */}
      <footer className="border-t border-border px-5 py-4">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <Button
            variant="outline"
            size="lg"
            className="flex-1 gap-1.5"
            onClick={() => go(-1)}
            disabled={index === 0}
          >
            <ChevronLeft className="h-5 w-5" /> Back
          </Button>
          {isLast ? (
            <Button
              size="lg"
              className="flex-1 gap-1.5"
              onClick={allDone ? () => navigate(-1) : markDone}
            >
              {allDone ? "Finish" : "Mark done"} <Check className="h-5 w-5" />
            </Button>
          ) : (
            <Button size="lg" className="flex-1 gap-1.5" onClick={markDone}>
              Next <ChevronRight className="h-5 w-5" />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
