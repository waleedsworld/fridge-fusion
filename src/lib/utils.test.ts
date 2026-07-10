import { describe, it, expect } from "vitest";
import { cn } from "./utils";

describe("cn (class merge helper)", () => {
  it("joins multiple class strings", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("keeps only truthy conditional classes", () => {
    expect(cn("base", false && "hidden", "shown", null, undefined)).toBe(
      "base shown"
    );
  });

  it("resolves conflicting tailwind utilities to the last one (twMerge)", () => {
    // twMerge should dedupe conflicting padding utilities.
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("px-2", "px-6")).toBe("px-6");
  });

  it("merges non-conflicting utilities without dropping any", () => {
    expect(cn("px-2", "py-4", "text-sm")).toBe("px-2 py-4 text-sm");
  });

  it("handles arrays and object syntax from clsx", () => {
    expect(cn(["a", "b"], { c: true, d: false })).toBe("a b c");
  });

  it("returns an empty string when given no meaningful input", () => {
    expect(cn(false, null, undefined, "")).toBe("");
  });
});
