"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { TimePickerClock } from "../lib/time-picker-clock.js";

interface UnitProps {
  label: string;
  value: string;
  min: number;
  max: number;
  locale: string;
  onChange: (value: string) => void;
  onConfirm: () => void;
}

/** @param props - Bounded clock segment and draft callbacks. @returns One numeric editor with step buttons. */
export function TimePickerUnit({ label, value, min, max, locale, onChange, onConfirm }: UnitProps) {
  const number = Number(value);
  const valid = value !== "" && number >= min && number <= max;
  const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: value.length === 2 ? 2 : 1 });
  /** @param delta - Direction of the step. @returns Updates only the selected part of the draft. */
  const step = (delta: number) => {
    const size = max - min + 1;
    const next = valid ? min + (number - min + delta + size) % size : min;
    onChange(String(next).padStart(2, "0"));
  };
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
      <Button type="button" variant="ghost" className="h-10 w-full text-muted-foreground" aria-label={label + " +"} onClick={() => step(1)}>
        <ChevronUp aria-hidden />
      </Button>
      <Input
        type="text" inputMode="numeric" autoComplete="off" role="spinbutton"
        aria-label={label} aria-valuemin={min} aria-valuemax={max}
        aria-valuenow={valid ? number : undefined} aria-invalid={!valid}
        className="h-14 rounded-xl border border-input bg-muted px-1 text-center text-2xl font-semibold tabular-nums focus:border-primary md:text-2xl"
        value={value === "" ? "" : digits.format(number)}
        onFocus={event => event.currentTarget.select()}
        onClick={event => event.currentTarget.select()}
        onChange={event => {
          const text = TimePickerClock.digits(event.target.value);
          if (/^\d{0,2}$/.test(text)) onChange(text);
        }}
        onBlur={() => { if (valid) onChange(value.padStart(2, "0")); }}
        onKeyDown={event => {
          if (event.key === "Enter") { event.preventDefault(); onConfirm(); }
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            step(event.key === "ArrowUp" ? 1 : -1);
          }
        }}
      />
      <Button type="button" variant="ghost" className="h-10 w-full text-muted-foreground" aria-label={label + " −"} onClick={() => step(-1)}>
        <ChevronDown aria-hidden />
      </Button>
    </div>
  );
}
