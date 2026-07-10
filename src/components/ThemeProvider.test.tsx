import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeProvider";

function ThemeProbe() {
  const { theme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button onClick={() => setTheme("dark")}>go-dark</button>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ThemeProvider / useTheme", () => {
  it("uses the provided defaultTheme when nothing is stored", () => {
    render(
      <ThemeProvider defaultTheme="light" storageKey="test-theme">
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId("theme").textContent).toBe("light");
    expect(document.documentElement.classList.contains("light")).toBe(true);
  });

  it("reads a previously persisted theme from localStorage", () => {
    localStorage.setItem("test-theme", "dark");
    render(
      <ThemeProvider defaultTheme="light" storageKey="test-theme">
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId("theme").textContent).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("persists and applies a new theme when setTheme is called", () => {
    render(
      <ThemeProvider defaultTheme="light" storageKey="test-theme">
        <ThemeProbe />
      </ThemeProvider>
    );
    act(() => {
      screen.getByText("go-dark").click();
    });
    expect(screen.getByTestId("theme").textContent).toBe("dark");
    expect(localStorage.getItem("test-theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("light")).toBe(false);
  });

  it("resolves the 'system' theme via matchMedia", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: true, // prefers dark
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList
    );
    render(
      <ThemeProvider defaultTheme="system" storageKey="test-theme">
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
