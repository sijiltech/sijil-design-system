"use client";

import * as React from "react";
import { Clock3 } from "lucide-react";
import { cn } from "../lib/cn.js";
import { TimePickerClock } from "../lib/time-picker-clock.js";
import { useDesignSystem } from "../provider/use-design-system.js";
import { Button } from "./button.js";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { SegmentedControl } from "./segmented-control.js";
import { TimePickerUnit } from "./time-picker-unit.js";

export interface TimePickerProps {
  /** Controlled local time in HH:mm. */
  value: string;
  onChange: (value: string) => void;
  label: string;
  labels: {
    hour: string;
    minute: string;
    period: string;
    am: string;
    pm: string;
    apply: string;
    cancel: string;
    invalid: string;
  };
  /** Additional selectable minutes within the inclusive limits, as minutes since midnight. */
  isMinuteAllowed?: (minuteOfDay: number) => boolean;
  min?: string;
  max?: string;
  disabled?: boolean;
  locale?: string;
  dir?: "ltr" | "rtl";
  className?: string;
}

/** @param props - Controlled clock value, labels and inclusive limits. @returns A date-field style trigger and editable minute picker. */
export function TimePicker({ value, onChange, label, labels, isMinuteAllowed, min = "00:00", max = "23:59", locale, dir, disabled, className }: TimePickerProps) {
  const system = useDesignSystem();
  const language = locale ?? system.locale;
  const [open, setOpen] = React.useState(false);
  if (!TimePickerClock.valid(min)) min = "00:00";
  if (!TimePickerClock.valid(max)) max = "23:59";
  const [draft, setDraft] = React.useState(value);
  const [rejected, setRejected] = React.useState(false);
  const hours = React.useMemo(() => TimePickerClock.hours(min, max, isMinuteAllowed), [min, max, isMinuteAllowed]);
  const unavailable = disabled || hours.length === 0;
  const requested = TimePickerClock.allowed(draft, min, max) ? draft : min;
  const preferred = Number(requested.slice(3));
  const index = Math.max(0, hours.findIndex(hour => hour.hour === Number(requested.slice(0, 2)) && hour.minutes.includes(preferred)));
  const slot = hours[index];
  const time = slot ? TimePickerClock.select(slot, preferred) : "";
  const minute = Number(time.slice(3));
  const cyclic = min === "00:00" && max === "23:59" && !isMinuteAllowed;
  const allowed = !unavailable && !rejected && TimePickerClock.allowed(time, min, max);

  /** @param next - Requested wall time. @returns Clears previous typing errors and keeps the draft within schedule. */
  const select = (next: string) => {
    setRejected(false);
    if (TimePickerClock.allowed(next, min, max)) setDraft(next);
  };

  /** @param pm - Desired half-day. @returns Selects the same hour when available, otherwise the nearest permitted hour. */
  const changePeriod = (pm: boolean) => {
    if (slot.pm === pm) return;
    const target = slot.hour % 12 + (pm ? 12 : 0);
    const choices = hours.filter(hour => hour.pm === pm);
    const nearest = choices.sort((a, b) => Math.abs(a.hour - target) - Math.abs(b.hour - target))[0];
    if (nearest) select(TimePickerClock.select(nearest, minute));
  };

  const text = TimePickerClock.format(value, language, labels);

  /** @param next - Requested popover visibility. @returns Resets uncommitted changes on opening. */
  const toggle = (next: boolean) => {
    if (next) { setRejected(false); setDraft(value); }
    setOpen(next);
  };

  /** @returns Commits one valid local time and returns focus to the trigger. */
  const confirm = () => {
    if (!allowed || disabled) return;
    setOpen(false);
    if (time !== value) onChange(time);
  };

  return (
    <Popover open={open && !unavailable} onOpenChange={toggle}>
      <PopoverTrigger asChild>
        <button type="button" disabled={unavailable} aria-label={label} aria-description={text} lang={language} dir={dir}
          className={cn("flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-input bg-muted px-3 py-[9px] text-sm text-foreground transition-colors hover:border-primary focus:border-primary focus:outline-none data-[state=open]:border-primary disabled:cursor-not-allowed disabled:opacity-50", className)}>
          <bdi dir="ltr" className="truncate tabular-nums">{text}</bdi>
          <Clock3 className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </button>
      </PopoverTrigger>
      {slot && <PopoverContent aria-label={label} lang={language} dir={dir} align="start" collisionPadding={8}
        className="w-64 max-w-[calc(100vw-1rem)] max-h-(--radix-popover-content-available-height) overflow-y-auto rounded-2xl border border-border p-3 shadow-lg"
        onOpenAutoFocus={event => { event.preventDefault(); (event.target as HTMLElement).focus(); }}>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-1 text-sm font-semibold">
          {label}
          <bdi dir="ltr" className="whitespace-nowrap text-xs font-medium tabular-nums text-muted-foreground">
            {TimePickerClock.format(min, language, labels)} – {TimePickerClock.format(max, language, labels)}
          </bdi>
        </div>
        <div dir="ltr" className="relative my-1 flex items-center gap-2">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 rounded-xl bg-muted" />
          <TimePickerUnit label={labels.hour} locale={language} index={index} cyclic={cyclic}
            periodStart={hours.findIndex(hour => hour.pm === slot.pm)} values={hours.map(hour => hour.display)} onReject={() => setRejected(true)}
            onChange={next => select(TimePickerClock.select(hours[next], minute))} onConfirm={confirm} />
          <span className="relative text-xl font-semibold text-muted-foreground" aria-hidden>:</span>
          <TimePickerUnit label={labels.minute} locale={language} index={slot.minutes.indexOf(minute)} cyclic={cyclic}
            values={slot.minutes}
            onChange={next => select(TimePickerClock.select(slot, slot.minutes[next]))}
            onReject={() => setRejected(true)} onConfirm={confirm} />
        </div>
        <SegmentedControl variant="track" ariaLabel={labels.period}
          value={slot.pm ? "pm" : "am"}
          options={[
            { value: "am", label: labels.am, disabled: hours.every(hour => hour.pm) },
            { value: "pm", label: labels.pm, disabled: hours.every(hour => !hour.pm) },
          ]}
          onChange={period => changePeriod(period === "pm")} />
        {!allowed && <p role="alert" className="mt-2 text-xs text-destructive">{labels.invalid}</p>}
        <div className="mt-3 flex gap-2">
          <Button type="button" className="flex-1" variant="ghost" onClick={() => toggle(false)}>{labels.cancel}</Button>
          <Button type="button" className="flex-1" variant="primary" disabled={!allowed} onClick={confirm}>{labels.apply}</Button>
        </div>
      </PopoverContent>}
    </Popover>
  );
}
