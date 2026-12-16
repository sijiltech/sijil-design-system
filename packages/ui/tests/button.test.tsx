import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { Button, buttonVariants } from "../src/index.js";

describe("Button component", () => {
  it("renders with default props and text content", () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole("button", { name: /click me/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute("data-slot", "button");
  });

  it("renders attendance-action variants as native buttons with type classes", () => {
    render(
      <>
        <Button variant="attendance-action" type="success">Request</Button>
        <Button variant="attendance-action" type="warning" aria-label="Edit 16/11/2026"><span>Edit</span></Button>
      </>,
    );
    const request = screen.getByRole("button", { name: "Request" });
    const edit = screen.getByRole("button", { name: "Edit 16/11/2026" });
    expect(request).toHaveAttribute("type", "button");
    expect(edit).toHaveAttribute("type", "button");
    expect(request).toHaveClass("att-action", "att-action-success");
    expect(edit).toHaveClass("att-action", "att-action-warning");
  });

  it("handles click events", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Submit</Button>);
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("respects disabled state", () => {
    const handleClick = vi.fn();
    render(<Button disabled onClick={handleClick}>Disabled</Button>);
    const btn = screen.getByRole("button", { name: /disabled/i });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("renders with different variants without error", () => {
    const { rerender } = render(<Button variant="destructive">Destructive</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-destructive");

    expect(screen.getByRole("button")).not.toHaveClass("btn-shimmer");

    rerender(<Button variant="outline">Outline</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-card", "hover:surface-tint");

    rerender(<Button variant="secondary">Secondary</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-secondary");

    rerender(<Button variant="ghost">Ghost</Button>);
    expect(screen.getByRole("button")).toHaveClass("hover:surface-tint");
  });

  it("adds xl, tint, and inverse without changing the existing variants", () => {
    expect(buttonVariants({ size: "xl" })).toContain("h-12 px-6 has-[>svg]:px-4");
    expect(buttonVariants({ size: "lg" })).toContain("h-10 px-6 has-[>svg]:px-4");
    expect(buttonVariants({ size: "lg" })).not.toContain("h-12");

    const tint = buttonVariants({ variant: "tint" });
    expect(tint).toContain("bg-card");
    expect(tint).toMatch(/(?:^|\s)text-foreground(?:\s|$)/);
    expect(tint).not.toContain("text-card-foreground");
    expect(tint).toContain("hover:bg-muted");
    expect(tint).not.toContain("hover:surface-tint");
    expect(tint).not.toContain("hover:text-");
    expect(tint).toContain("btn-shimmer");
    expect(tint).toContain("[--button-shimmer-highlight:color-mix(in_srgb,currentColor_24%,transparent)]");
    expect(tint).not.toContain("shadow-md");

    const inverse = buttonVariants({ variant: "inverse" });
    expect(inverse).toContain("bg-foreground");
    expect(inverse).toContain("text-background");
    expect(inverse).toContain("shadow-md");
    expect(inverse).toContain("shadow-primary-glow/20");
    expect(inverse).toContain("hover:bg-foreground/90");
    expect(inverse).not.toContain("hover:surface-tint");
    expect(inverse).not.toContain("hover:text-");
    expect(inverse).toContain("hover:shadow-lg");
    expect(inverse).toContain("hover:shadow-primary-glow/40");
    expect(inverse).toContain("btn-shimmer");
    expect(inverse).toContain("[--button-shimmer-highlight:color-mix(in_srgb,currentColor_24%,transparent)]");
    expect(inverse).not.toContain("text-hover-text");

    expect(buttonVariants({ variant: "outline" })).not.toContain("btn-shimmer");
    expect(buttonVariants({ variant: "header" })).toContain("btn-shimmer");
    expect(buttonVariants({ variant: "default", noShimmer: true })).not.toContain("btn-shimmer");
    expect(buttonVariants({ variant: "tint", noShimmer: true })).toContain("btn-shimmer");
  });

  it("supports polymorphic rendering via asChild", () => {
    render(
      <Button asChild>
        <a href="https://example.com">Link Button</a>
      </Button>
    );
    const link = screen.getByRole("link", { name: /link button/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("data-slot", "button");
  });

  it("passes accessibility checks", async () => {
    const { container } = render(<Button>Accessible Action</Button>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

