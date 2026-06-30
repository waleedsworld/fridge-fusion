import { useMemo } from "react";

export type LandingVariant = "a" | "b";

/**
 * Reads the active landing-page variant from the URL query string.
 *
 * A lightweight, dependency-free A/B toggle:
 *   - `?variant=b` (or `?variant=B`) -> variant "b"
 *   - anything else / missing        -> variant "a" (the original hero)
 *
 * Kept intentionally simple (no persistence, no cookies) so the default
 * experience is byte-for-byte the original and the variant is opt-in via URL.
 */
export function useVariant(): LandingVariant {
  return useMemo(() => {
    if (typeof window === "undefined") return "a";
    const param = new URLSearchParams(window.location.search)
      .get("variant")
      ?.toLowerCase()
      .trim();
    return param === "b" ? "b" : "a";
  }, []);
}
