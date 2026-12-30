import { useState } from "react";
import { TimePickerClock } from "../lib/time-picker-clock.js";
import type { TimePickerProps } from "./time-picker.js";

/** @param props - Controlled time, labels and permitted slots. @returns Field draft and commit handlers. */
export function useTimeEntry({ value, labels, hours, onChange, disabled }: Pick<TimePickerProps, "value" | "labels" | "onChange" | "disabled"> & {
  hours: ReturnType<typeof TimePickerClock.hours>;
}) {
  const [entry, setEntry] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);

  /** @param next - Raw input or null to restore the controlled display. @returns Nothing. */
  const edit = (next: string | null) => {
    setInvalid(false);
    setEntry(next);
  };

  /** @param blur - Restore the last confirmed time when leaving an invalid field. @returns Nothing. */
  const commit = (blur: boolean) => {
    if (entry === null || disabled) return;
    const next = TimePickerClock.parse(entry, labels);
    const [hour, minute] = next.split(":").map(Number);
    if (!next || !hours.some(slot => slot.hour === hour && slot.minutes.includes(minute))) {
      setInvalid(true);
      if (blur) setEntry(null);
      return;
    }
    edit(null);
    if (next !== value) onChange(next);
  };

  return { entry, invalid, edit, commit };
}
