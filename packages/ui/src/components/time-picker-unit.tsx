"use client";

import { useMemo, useState } from "react";
import { Input } from "./input.js";
import { TimePickerClock } from "../lib/time-picker-clock.js";
import { cn } from "../lib/cn.js";
import { useTimeWheel } from "./use-time-wheel.js";

interface UnitProps {
  label: string;
  values: number[];
  index: number;
  cyclic: boolean;
  periodStart?: number;
  locale: string;
  onReject: () => void;
  onChange: (index: number) => void;
  onConfirm: () => void;
}

/** @param props - Editable clock segment. @returns A five-row wheel with two extra rows for continuous movement. */
export function TimePickerUnit({ label, values, index, cyclic, periodStart = 0, locale, onChange, onReject, onConfirm }: UnitProps) {
  const [editing, setEditing] = useState<string | null>(null);
  const wheel = useTimeWheel({ value: index, min: 0, max: values.length - 1, cyclic, onChange });
  const value = editing ?? String(values[index]).padStart(2, "0");

  /** @param raw - Localized input. @returns Accepts only scheduled values or an unfinished numeric prefix. */
  const type = (raw: string) => {
    const text = TimePickerClock.digits(raw);
    if (!/^\d{0,2}$/.test(text)) return;
    const preferred = values.indexOf(Number(text), periodStart);
    const next = preferred >= 0 ? preferred : values.indexOf(Number(text));
    if (text === "" || (text.length === 1 && values.some(n => String(n).padStart(2, "0").startsWith(text)))) {
      setEditing(text);
      if (text && next >= 0) onChange(next);
      return;
    }
    setEditing(null);
    if (next < 0) onReject();
    else onChange(next);
  };
  const digits = useMemo(() => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }), [locale]);
  const single = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  return (
    <div className="relative min-w-0 flex-1">
      <Input
        ref={wheel.input}
        type="text" inputMode="numeric" autoComplete="off" role="spinbutton"
        aria-label={label} aria-valuemin={Math.min(...values)} aria-valuemax={Math.max(...values)}
        aria-valuenow={values[index]}
        className="peer pointer-events-none absolute top-1/2 z-10 h-9 -translate-y-1/2 rounded-lg bg-transparent p-0 text-center text-xl font-semibold tabular-nums opacity-0 focus:bg-muted focus:opacity-100 aria-invalid:opacity-100 md:text-xl"
        value={value === "" ? "" : (value.length === 2 ? digits : single).format(Number(value))}
        onFocus={event => { wheel.stop(); event.currentTarget.select(); }}
        onChange={event => type(event.target.value)}
        onBlur={() => setEditing(null)}
        onKeyDown={event => {
          if (event.key === "Enter") { event.preventDefault(); onConfirm(); }
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            setEditing(null);
            wheel.step(event.key === "ArrowUp" ? 1 : -1);
          }
        }}
      />
      <div ref={wheel.viewport} data-slot="time-wheel" aria-hidden="true"
        className="h-45 cursor-grab touch-none overflow-hidden overscroll-contain select-none active:cursor-grabbing"
        onPointerDown={wheel.begin} onPointerMove={wheel.move} onPointerUp={wheel.finish}
        onPointerCancel={wheel.finish} onLostPointerCapture={wheel.finish}>
        {[-3, -2, -1, 0, 1, 2, 3].map(delta => (
          <div key={delta} className={cn(
            "pointer-events-none flex h-9 items-center justify-center font-medium tabular-nums",
            delta === 0 ? "text-xl font-bold text-foreground" : "text-base text-muted-foreground",
            Math.abs(delta) >= 2 && "opacity-40",
          )}>
            {wheel.visible(index + delta) && digits.format(values[wheel.wrap(index + delta)])}
          </div>
        ))}
      </div>
    </div>
  );
}
