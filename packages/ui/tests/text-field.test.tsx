import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TextField } from "../src/index.js";

describe("TextField", () => {
  it("puts the label on the field and associates it with the input", () => {
    render(<TextField label="Email" placeholder="name@company.com" />);
    const field = screen.getByRole("textbox", { name: "Email" });
    expect(field).toHaveAttribute("placeholder", "name@company.com");
    expect(field).toHaveClass("h-9", "rounded-xl", "bg-input", "border-transparent");
    const label = field.closest("[data-slot=text-field]")?.querySelector("label");
    expect(label).toHaveClass("absolute", "top-0", "-translate-y-1/2", "text-xs");
    expect(label).not.toHaveClass("bg-background");
  });

  it("shows the required mark beside the label", () => {
    render(<TextField label="Email" required />);
    const field = screen.getByRole("textbox", { name: "Email" });
    expect(field).toBeRequired();
    const mark = screen.getByText("*");
    expect(mark).toHaveAttribute("aria-hidden", "true");
    expect(mark.closest("label")).toHaveTextContent("Email");
  });

  it("draws a red border and keeps the error tight under the field", () => {
    render(<TextField label="Email" error="Please specify this field." />);
    const field = screen.getByRole("textbox", { name: "Email" });
    const message = screen.getByRole("alert");

    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAttribute("aria-describedby", message.id);
    expect(message).toHaveTextContent("Please specify this field.");
    expect(message).toHaveClass("mt-0.5");
    expect(field).toHaveClass("bg-danger-light");
    expect(field.parentElement?.querySelector("[data-slot=text-field-border]")).toHaveClass("border-destructive");
    expect(field.closest("[data-slot=text-field]")).toHaveAttribute("data-invalid", "true");
  });

  it("leaves the border quiet when there is no error", () => {
    render(<TextField label="Email" />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByRole("textbox")).not.toHaveClass("border-destructive");
  });

  it("raises xl to h-12 and keeps the typed value", () => {
    const handleChange = vi.fn();
    render(<TextField label="Email" size="xl" onChange={handleChange} />);
    const field = screen.getByRole("textbox", { name: "Email" });
    expect(field).toHaveClass("h-12");
    expect(field).not.toHaveClass("h-9");
    fireEvent.change(field, { target: { value: "maya@sijil.dev" } });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });
});
