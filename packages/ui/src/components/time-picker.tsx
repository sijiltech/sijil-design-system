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
  min?: string;
  max?: string;
  disabled?: boolean;
  locale?: string;
  dir?: "ltr" | "rtl";
  className?: string;
}

/** @param props - Controlled clock value, labels and inclusive limits. @returns A date-field style trigger and editable minute picker. */
export function TimePicker({ value, onChange, label, labels, min = "00:00", max = "23:59", locale, dir, disabled, className }: TimePickerProps) {
  const system = useDesignSystem();
  const language = locale ?? system.locale;
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState(() => TimePickerClock.parts(value || min));
  const time = TimePickerClock.join(draft);
  const allowed = TimePickerClock.allowed(time, min, max);
  const text = TimePickerClock.format(value, language, labels);

  /** @param next - Requested popover visibility. @returns Resets uncommitted changes on opening. */
  const toggle = (next: boolean) => {
    if (next) setDraft(TimePickerClock.parts(TimePickerClock.valid(value) ? value : min));
    setOpen(next);
  };

  /** @returns Commits one valid local time and returns focus to the trigger. */
  const confirm = () => {
    if (!allowed || disabled) return;
    setOpen(false);
    if (time !== value) onChange(time);
  };

  return (
    <Popover open={open && !disabled} onOpenChange={toggle}>
      <PopoverTrigger asChild>
        <button type="button" disabled={disabled} aria-label={label} aria-description={text} lang={language} dir={dir}
          className={cn("flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-input bg-muted px-3 py-[9px] text-sm text-foreground transition-colors hover:border-primary focus:border-primary focus:outline-none data-[state=open]:border-primary disabled:cursor-not-allowed disabled:opacity-50", className)}>
          <bdi dir="ltr" className="truncate tabular-nums">{text}</bdi>
          <Clock3 className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={label} lang={language} dir={dir} align="start" collisionPadding={8}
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
          <TimePickerUnit label={labels.hour} locale={language} value={draft.hour} min={1} max={12}
            onChange={hour => setDraft(current => ({ ...current, hour }))} onConfirm={confirm} />
          <span className="relative text-xl font-semibold text-muted-foreground" aria-hidden>:</span>
          <TimePickerUnit label={labels.minute} locale={language} value={draft.minute} min={0} max={59}
            onChange={minute => setDraft(current => ({ ...current, minute }))} onConfirm={confirm} />
        </div>
        <SegmentedControl variant="track" ariaLabel={labels.period}
          value={draft.pm ? "pm" : "am"}
          options={[{ value: "am", label: labels.am }, { value: "pm", label: labels.pm }]}
          onChange={period => setDraft(current => ({ ...current, pm: period === "pm" }))} />
        {!allowed && <p role="alert" className="mt-2 text-xs text-destructive">{labels.invalid}</p>}
        <div className="mt-3 flex gap-2">
          <Button type="button" className="flex-1" variant="ghost" onClick={() => toggle(false)}>{labels.cancel}</Button>
          <Button type="button" className="flex-1" variant="primary" disabled={!allowed} onClick={confirm}>{labels.apply}</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
