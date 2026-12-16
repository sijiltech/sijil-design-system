import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DatePickerFields } from "../src/date-picker.js";

describe("DatePickerFields", () => {
  it("shows the day month year text with the calendar icon after it", () => {
    render(
      <DatePickerFields
        mode="range"
        label="Dates"
        fromLabel="From"
        toLabel="To"
        required
        value={{ from: new Date(2026, 11, 8), to: new Date(2026, 11, 8) }}
        onChange={vi.fn()}
      />,
    );

    const from = screen.getByRole("button", { name: "From: 08 / 12 / 2026" });
    expect(from).toHaveTextContent("08 / 12 / 2026");
    expect(from.querySelector("svg")).not.toBeNull();
    expect(from.className).toContain("bg-muted");
    expect(screen.getByText("From")).toBeInTheDocument();
    expect(screen.getByText("To")).toBeInTheDocument();
  });
});
