import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TimePicker } from "../src/components/time-picker.js";
import { TimePickerClock } from "../src/lib/time-picker-clock.js";

const labels = { hour: "Hour", minute: "Minute", period: "Period", am: "AM", pm: "PM", apply: "Apply", cancel: "Cancel", invalid: "Outside schedule" };
const props = { label: "Start", value: "08:27", min: "08:00", max: "18:00", labels };

describe("TimePicker", () => {
  it("edits a minute with the keyboard and waits for confirmation", async () => {
    const onChange = vi.fn();
    render(<TimePicker {...props} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    const minute = await screen.findByRole("spinbutton", { name: "Minute" });
    fireEvent.keyDown(minute, { key: "ArrowUp" });
    expect(minute).toHaveValue("28");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Apply"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("08:28");
  });

  it("accepts Arabic digits and blocks an out-of-range afternoon", async () => {
    const onChange = vi.fn();
    render(<TimePicker {...props} locale="ar-EG" dir="rtl" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Start"));
    fireEvent.click(await screen.findByText("PM"));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Apply")).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Hour"), { target: { value: "٠٢" } });
    const minute = screen.getByLabelText("Minute");
    fireEvent.change(minute, { target: { value: "٣٧" } });
    fireEvent.keyDown(minute, { key: "Enter" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith("14:37");
  });

  it("discards draft on cancel and honours disabled triggers", async () => {
    const onChange = vi.fn();
    const view = render(<TimePicker {...props} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Start"));
    fireEvent.click(await screen.findByLabelText("Minute −"));
    fireEvent.click(screen.getByText("Cancel"));
    fireEvent.click(screen.getByLabelText("Start"));
    expect(await screen.findByLabelText("Minute")).toHaveValue("27");
    expect(onChange).not.toHaveBeenCalled();
    view.rerender(<TimePicker {...props} disabled onChange={onChange} />);
    expect(screen.getByLabelText("Start")).toBeDisabled();
  });

  it("round trips the full day and handles overnight schedules", () => {
    for (let n = 0; n < 1440; ++n) {
      const clock = String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
      expect(TimePickerClock.join(TimePickerClock.parts(clock))).toBe(clock);
    }
    expect(TimePickerClock.allowed("00:01", "22:00", "06:00")).toBe(true);
    expect(TimePickerClock.allowed("12:01", "22:00", "06:00")).toBe(false);
    expect(TimePickerClock.allowed("22:60", "22:00", "06:00")).toBe(false);
  });
});
