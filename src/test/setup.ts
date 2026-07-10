import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Ensure the DOM is reset between tests so component trees don't leak state.
afterEach(() => {
  cleanup();
});

// jsdom does not implement matchMedia; several hooks/components (useIsMobile,
// ThemeProvider) rely on it. Provide a minimal, controllable stub.
if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}
