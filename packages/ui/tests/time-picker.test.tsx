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

  it("accepts Arabic digits and moves to the closest permitted afternoon", async () => {
    const onChange = vi.fn();
    render(<TimePicker {...props} locale="ar-EG" dir="rtl" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Start"));
    fireEvent.click(await screen.findByText("PM"));
    expect(screen.getByLabelText("Hour")).toHaveValue("٠٦");
    expect(screen.getByLabelText("Minute")).toHaveValue("٠٠");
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
    fireEvent.wheel(document.querySelectorAll('[data-slot="time-wheel"]')[1], { deltaY: -100 });
    expect(screen.getByLabelText("Minute")).toHaveValue("26");
    fireEvent.click(screen.getByText("Cancel"));
    fireEvent.click(screen.getByLabelText("Start"));
    expect(await screen.findByLabelText("Minute")).toHaveValue("27");
    expect(onChange).not.toHaveBeenCalled();
    view.rerender(<TimePicker {...props} disabled onChange={onChange} />);
    expect(screen.getByLabelText("Start")).toBeDisabled();
  });

  it("drags continuously across the minute boundary and taps an adjacent row", () => {
    const onChange = vi.fn();
    render(<TimePicker {...props} min="00:00" max="23:59" value="08:59" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Start"));
    const wheel = document.querySelectorAll<HTMLElement>('[data-slot="time-wheel"]')[1];
    Object.defineProperty(wheel, "clientHeight", { value: 200 });
    wheel.setPointerCapture = vi.fn();
    fireEvent.pointerDown(wheel, { pointerId: 7, button: 0, clientY: 110 });
    fireEvent.pointerMove(wheel, { pointerId: 7, clientY: 30 });
    expect(screen.getByLabelText("Minute")).toHaveValue("01");
    fireEvent.pointerCancel(wheel, { pointerId: 7 });
    expect(screen.getByLabelText("Minute")).toHaveValue("59");
    fireEvent.pointerDown(wheel, { pointerId: 8, button: 0, clientY: 140 });
    fireEvent.pointerUp(wheel, { pointerId: 8, clientY: 140 });
    expect(screen.getByLabelText("Minute")).toHaveValue("00");
    fireEvent.click(screen.getByText("Apply"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("08:00");
  });
  it("stops a drag at the first and last work minutes and rejects invalid typing", () => {
    const onChange = vi.fn();
    render(<TimePicker {...props} min="08:15" max="11:20" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Start"));
    expect(screen.getByRole("radio", { name: "PM" })).toBeDisabled();
    const [hour, minute] = screen.getAllByRole("spinbutton");
    const wheels = document.querySelectorAll<HTMLElement>('[data-slot="time-wheel"]');
    for (const wheel of wheels) {
      Object.defineProperty(wheel, "clientHeight", { value: 200 });
      wheel.setPointerCapture = vi.fn();
      fireEvent.pointerDown(wheel, { pointerId: 7, button: 0, clientY: 100 });
      fireEvent.pointerMove(wheel, { pointerId: 7, clientY: 1800 });
      fireEvent.pointerUp(wheel, { pointerId: 7, clientY: 1800 });
    }
    expect(hour).toHaveValue("08");
    expect(minute).toHaveValue("15");
    expect(wheels[0].textContent).not.toContain("07");
    fireEvent.change(minute, { target: { value: "14" } });
    expect(minute).toHaveValue("15");
    expect(screen.getByText("Apply")).toBeDisabled();
    fireEvent.change(minute, { target: { value: "55" } });
    fireEvent.change(hour, { target: { value: "11" } });
    fireEvent.keyDown(hour, { key: "ArrowUp" });
    fireEvent.wheel(wheels[1], { deltaY: 120 });
    expect(hour).toHaveValue("11");
    expect(minute).toHaveValue("20");
    fireEvent.click(screen.getByText("Apply"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("11:20");
  });

  it("crosses midnight within a shift and stops at the single closing minute", () => {
    render(<TimePicker {...props} min="22:00" max="00:00" value="23:45" onChange={vi.fn()} />);
    fireEvent.click(screen.getByLabelText("Start"));
    const [hour, minute] = screen.getAllByRole("spinbutton");
    fireEvent.keyDown(hour, { key: "ArrowUp" });
    fireEvent.keyDown(minute, { key: "ArrowUp" });
    expect(hour).toHaveValue("12");
    expect(minute).toHaveValue("00");
    expect(screen.getByRole("radio", { name: "AM" })).toHaveAttribute("aria-checked", "true");
  });

  it("skips closed minutes and entire hours between shifts", () => {
    const accepts = (minute: number) => minute <= 9 * 60 + 15 || minute >= 11 * 60 + 30;
    render(<TimePicker {...props} value="09:15" isMinuteAllowed={accepts} onChange={vi.fn()} />);
    fireEvent.click(screen.getByLabelText("Start"));
    const [hour, minute] = screen.getAllByRole("spinbutton");
    fireEvent.keyDown(minute, { key: "ArrowUp" });
    expect(minute).toHaveValue("15");
    fireEvent.keyDown(hour, { key: "ArrowUp" });
    expect(hour).toHaveValue("11");
    expect(minute).toHaveValue("30");
  });

  it("commits direct input on Enter or blur and cancels with Escape", () => {
    const onChange = vi.fn();
    render(<TimePicker {...props} onChange={onChange} />);
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "٢:٣٧ م" } });
    fireEvent.keyDown(field, { key: "Enter" });
    fireEvent.blur(field);
    fireEvent.change(field, { target: { value: "0935" } });
    fireEvent.blur(field);
    fireEvent.change(field, { target: { value: "10:25" } });
    fireEvent.keyDown(field, { key: "Escape" });
    fireEvent.blur(field);
    expect(onChange.mock.calls).toEqual([["14:37"], ["09:35"]]);
    expect(field).toHaveValue("08:27 AM");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("rejects breaks, malformed times and out-of-range entries without rounding", () => {
    const onChange = vi.fn();
    render(<TimePicker {...props} isMinuteAllowed={n => n !== 600} onChange={onChange} />);
    const field = screen.getByRole("textbox");
    for (const value of ["10:00", "08:61", "07:59", "6:01 pm", "13:20 AM", ""]) {
      fireEvent.change(field, { target: { value } });
      fireEvent.keyDown(field, { key: "Enter" });
      expect(screen.getByRole("alert")).toHaveTextContent(labels.invalid);
      fireEvent.blur(field);
      expect(field).toHaveValue("08:27 AM");
    }
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "12:15 pm" } });
    fireEvent.blur(field);
    expect(onChange).toHaveBeenCalledExactlyOnceWith("12:15");
    expect(screen.queryByRole("alert")).toBeNull();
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
