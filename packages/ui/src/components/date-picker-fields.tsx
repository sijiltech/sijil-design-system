"use client";

import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import type { DateRange, Matcher } from "react-day-picker";
import { cn } from "../lib/cn.js";
import { useDesignSystem } from "../provider/use-design-system.js";
import { CalendarLocaleContext } from "../provider/calendar-locale-context.js";
import { Calendar } from "./calendar.js";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";

interface DatePickerFieldsBaseProps {
  label: string;
  placeholder?: string;
  hint?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  disabledDates?: Matcher | Matcher[];
  className?: string;
}

export type DatePickerFieldsProps = DatePickerFieldsBaseProps & (
  | { mode?: "single"; value?: Date; onChange: (date: Date) => void }
  | { mode: "range"; value?: DateRange; onChange: (range: DateRange) => void; fromLabel?: string; toLabel?: string }
);

interface DateFieldProps {
  label: string;
  value?: Date;
  defaultMonth?: Date;
  onSelect: (date: Date) => void;
  disabled?: boolean;
  disabledDates: Matcher[];
  placeholder: string;
  showLabel?: boolean;
}

function formatFieldDate(value: Date, language: string, localeCode: string | undefined, numerals: Intl.DateTimeFormatOptions["numberingSystem"]) {
  const parts = new Intl.DateTimeFormat(localeCode ?? language, {
    calendar: "gregory",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    numberingSystem: numerals,
  }).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("day")} / ${part("month")} / ${part("year")}`;
}

function DateField({ label, value, defaultMonth, onSelect, disabled, disabledDates, placeholder, showLabel }: DateFieldProps) {
  const { locale: language } = useDesignSystem();
  const { locale, numerals } = React.useContext(CalendarLocaleContext);
  const [open, setOpen] = React.useState(false);
  const text = value ? formatFieldDate(value, language, locale?.code, numerals ?? "latn") : placeholder;

  return (
    <div className="min-w-0">
      {showLabel && <span className="mb-1 block text-[12px] font-medium text-muted-foreground">{label}</span>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-label={`${label}: ${text}`}
            className="flex w-full min-w-0 cursor-pointer items-center justify-between rounded-[10px] border border-input bg-muted px-3 py-[9px] text-sm text-foreground transition-colors duration-150 focus:border-primary focus:outline-none"
          >
            <span className="truncate">{text}</span>
            <CalendarIcon size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            autoFocus
            mode="single"
            defaultMonth={value ?? defaultMonth}
            selected={value}
            disabled={disabledDates}
            onSelect={(date) => {
              if (date) {
                onSelect(date);
                setOpen(false);
              }
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

/** Date field with either one calendar trigger or separate start and end triggers. */
export function DatePickerFields(props: DatePickerFieldsProps) {
  const { label, hint, required, className, disabled, placeholder = "Pick a date" } = props;
  const matchers = Array.isArray(props.disabledDates) ? props.disabledDates : props.disabledDates ? [props.disabledDates] : [];

  return (
    <fieldset data-slot="date-picker-fields" disabled={disabled} className={cn("min-w-0 border-0 p-0", className)}>
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-muted-foreground">
          {label}{required && <> <span className="text-destructive" aria-hidden="true">*</span></>}
        </span>
        {props.mode === "range" ? (
          <div className="grid grid-cols-2 gap-2.5">
            <DateField
              label={props.fromLabel ?? "From"}
              value={props.value?.from}
              defaultMonth={props.value?.to}
              disabled={disabled}
              disabledDates={props.value?.to ? [...matchers, { after: props.value.to }] : matchers}
              placeholder={placeholder}
              showLabel
              onSelect={(from) => props.onChange({ from, to: props.value?.to })}
            />
            <DateField
              label={props.toLabel ?? "To"}
              value={props.value?.to}
              defaultMonth={props.value?.from}
              disabled={disabled}
              disabledDates={props.value?.from ? [...matchers, { before: props.value.from }] : matchers}
              placeholder={placeholder}
              showLabel
              onSelect={(to) => props.onChange({ from: props.value?.from, to })}
            />
          </div>
        ) : (
          <DateField label={label} value={props.value} disabled={disabled} disabledDates={matchers} placeholder={placeholder} onSelect={props.onChange} />
        )}
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </fieldset>
  );
}
