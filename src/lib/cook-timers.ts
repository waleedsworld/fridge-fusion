/**
 * Utilities for Cook Mode: detect cooking durations mentioned in a recipe step
 * so we can offer a one-tap countdown timer inline with the instructions.
 */

export interface DetectedTimer {
  /** Total seconds for the timer. */
  seconds: number;
  /** Human-friendly label, e.g. "10 min" or "1 hr 30 min". */
  label: string;
  /** The exact substring of the step that triggered the match. */
  match: string;
}

const UNIT_TO_SECONDS: Record<string, number> = {
  second: 1,
  sec: 1,
  s: 1,
  minute: 60,
  min: 60,
  m: 60,
  hour: 3600,
  hr: 3600,
  h: 3600,
};

// Matches things like "10 minutes", "1-2 min", "1 hour", "30 secs", "1 1/2 hours"
const DURATION_RE =
  /(\d+(?:\s*[-–to]+\s*\d+)?(?:\.\d+)?(?:\s+\d\/\d)?)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/gi;

function normaliseUnit(raw: string): number | null {
  const key = raw.toLowerCase().replace(/s$/, "");
  return UNIT_TO_SECONDS[key] ?? null;
}

/** Parse the leading numeric portion of a match, taking the upper bound of a range. */
function parseAmount(raw: string): number {
  // Handle simple fraction like "1 1/2"
  const fraction = raw.match(/(\d+)\s+(\d)\/(\d)/);
  if (fraction) {
    return Number(fraction[1]) + Number(fraction[2]) / Number(fraction[3]);
  }
  // Handle ranges like "1-2" or "1 to 2" -> take the larger (safer) value
  const parts = raw.split(/[-–]|to/).map((p) => parseFloat(p.trim())).filter((n) => !isNaN(n));
  if (parts.length === 0) return 0;
  return Math.max(...parts);
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h} hr`);
  if (m > 0) parts.push(`${m} min`);
  if (sec > 0 && h === 0) parts.push(`${sec} sec`);
  return parts.join(" ") || "0 sec";
}

/** Format seconds as a running clock, e.g. 05:09 or 1:02:00. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

/**
 * Scan a step of instructions and return the first sensible timer it mentions.
 * Returns null when no cookable duration is found.
 */
export function detectTimer(step: string): DetectedTimer | null {
  DURATION_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = DURATION_RE.exec(step)) !== null) {
    const unitSeconds = normaliseUnit(m[2]);
    if (unitSeconds == null) continue;
    const amount = parseAmount(m[1]);
    if (amount <= 0) continue;
    const seconds = Math.round(amount * unitSeconds);
    // Ignore trivially short or absurdly long detections.
    if (seconds < 5 || seconds > 6 * 3600) continue;
    return { seconds, label: formatDuration(seconds), match: m[0].trim() };
  }
  return null;
}

/** A short two-tone chime using the Web Audio API — no asset files required. */
export function playChime() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const tones = [880, 1174.66, 880];
    tones.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = now + i * 0.22;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.4, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1200);
  } catch {
    /* audio is best-effort; ignore failures */
  }
}
