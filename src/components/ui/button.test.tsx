import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, buttonVariants } from "./button";

describe("buttonVariants", () => {
  it("applies default variant + size classes when none specified", () => {
    const cls = buttonVariants({});
    expect(cls).toContain("bg-primary");
    expect(cls).toContain("h-10");
  });

  it("applies the requested variant and size", () => {
    const cls = buttonVariants({ variant: "destructive", size: "lg" });
    expect(cls).toContain("bg-destructive");
    expect(cls).toContain("h-11");
  });

  it("supports custom project-specific variants", () => {
    expect(buttonVariants({ variant: "action" })).toContain("bg-blue-600");
    expect(buttonVariants({ size: "xl" })).toContain("h-12");
  });
});

describe("Button", () => {
  it("renders its children as a native button by default", () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole("button", { name: "Click me" });
    expect(btn.tagName).toBe("BUTTON");
  });

  it("fires onClick when clicked", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire onClick when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Nope
      </Button>
    );
    await userEvent.click(screen.getByRole("button", { name: "Nope" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders as a child element (anchor) when asChild is set", () => {
    render(
      <Button asChild>
        <a href="/dashboard">Dashboard</a>
      </Button>
    );
    const link = screen.getByRole("link", { name: "Dashboard" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/dashboard");
    // Slot should forward the button variant classes onto the anchor.
    expect(link.className).toContain("inline-flex");
  });

  it("merges caller-supplied className with variant classes", () => {
    render(<Button className="custom-x">Styled</Button>);
    expect(screen.getByRole("button", { name: "Styled" }).className).toContain(
      "custom-x"
    );
  });
});
