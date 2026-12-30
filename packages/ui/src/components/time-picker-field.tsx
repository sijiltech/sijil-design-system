import * as React from "react";
import { Clock3 } from "lucide-react";
import { cn } from "../lib/cn.js";
import { TimePickerClock } from "../lib/time-picker-clock.js";
import { Input } from "./input.js";
import { PopoverAnchor, PopoverTrigger } from "./popover.js";
import type { TimePickerProps } from "./time-picker.js";
import { useTimeEntry } from "./use-time-entry.js";

/** @param props - Localized field settings and selectable minutes. @returns Editable time and a separate wheel trigger. */
export function TimePickerField(props: TimePickerProps & { locale: string; hours: ReturnType<typeof TimePickerClock.hours> }) {
  const { label, labels, locale, value, disabled, dir, className } = props;
  const { entry, invalid, edit, commit } = useTimeEntry(props);
  const text = TimePickerClock.format(value, locale, labels);
  const errorId = React.useId();

  return (
    <PopoverAnchor asChild>
      <div lang={locale} dir={dir} className={cn("relative flex w-full min-w-0 items-center rounded-[10px] bg-muted text-sm text-foreground has-disabled:opacity-50", className)}>
        <Input type="text" dir="ltr" autoComplete="off" disabled={disabled}
          aria-label={label + " (" + labels.hour + ":" + labels.minute + ")"}
          aria-invalid={invalid} aria-describedby={invalid ? errorId : undefined}
          className={cn("h-auto flex-1 bg-transparent px-3 py-[9px] text-sm tabular-nums focus-visible:bg-secondary focus-visible:ring-0 focus-visible:shadow-none disabled:opacity-100", dir === "rtl" && "text-right")}
          value={entry ?? text} onFocus={event => { edit(null); event.currentTarget.select(); }}
          onChange={event => edit(event.target.value)} onBlur={() => commit(true)}
          onKeyDown={event => {
            if (event.key === "Enter") { event.preventDefault(); commit(false); }
            if (event.key === "Escape" && (entry !== null || invalid)) {
              event.preventDefault();
              event.stopPropagation();
              edit(null);
            }
          }} />
        <PopoverTrigger asChild>
          <button type="button" disabled={disabled} dir={dir} aria-label={label} aria-description={text}
            className="self-stretch cursor-pointer rounded-lg ps-1 pe-3 text-muted-foreground hover:text-foreground focus-visible:bg-secondary focus-visible:text-foreground focus-visible:outline-none disabled:cursor-not-allowed"
            onClick={() => edit(null)}>
            <span className="sr-only">{text}</span>
            <Clock3 className="size-4" aria-hidden />
          </button>
        </PopoverTrigger>
        {invalid && <span id={errorId} role="alert" className="absolute start-0 top-full z-10 rounded-md bg-popover px-2 text-xs text-destructive shadow-sm">{labels.invalid}</span>}
      </div>
    </PopoverAnchor>
  );
}
