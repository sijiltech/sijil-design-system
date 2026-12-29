"use client";

import * as React from "react";

import { cn } from "../lib/cn.js";
import { groupCardClassName, groupSelectionClassName, type GroupVariant } from "../lib/group-variant.js";

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  /** `track` is the full-width leave duration bar: secondary track, darker selected segment. */
  variant?: GroupVariant | "surface" | "track";
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Accessible name for the radio group. */
  ariaLabel: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Full-width, equal-segment picker (iOS/Material style) for mutually exclusive choices.
 *
 * @param props - Options, current value, change handler.
 * @returns Radio-group segmented control.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  variant = "surface",
  disabled = false,
}: SegmentedControlProps<T>) {
  const onSurface = variant === "surface";
  const onTrack = variant === "track";

  return (
    <div
      role="radiogroup"
      data-slot="segmented-control"
      data-variant={variant}
      aria-label={ariaLabel}
      className={cn(
        "grid gap-1",
        variant === "card" && groupCardClassName,
        onSurface && "gap-0.5 rounded-lg bg-background p-0.5",
        onTrack && "w-full gap-[3px] rounded-[10px] bg-secondary p-[3px]",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled || option.disabled}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex min-w-0 items-center justify-center gap-1 text-[13px] transition-colors select-none disabled:cursor-not-allowed disabled:opacity-40",
              onTrack
                ? "cursor-pointer rounded-[8px] border border-transparent px-1 py-[7px] focus:outline-none"
                : "h-8 px-2 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              !onTrack && (onSurface ? "rounded-md" : "rounded-xl hover:surface-tint hover:text-hover-text"),
              onTrack
                ? active
                  ? "bg-card font-semibold text-foreground shadow"
                  : "bg-transparent font-medium text-muted-foreground hover:text-foreground"
                : active
                  ? [variant === "surface" ? "bg-card text-foreground shadow-sm dark:bg-muted" : groupSelectionClassName[variant], "font-semibold"]
                  : ["font-medium text-muted-foreground", onSurface ? "active:bg-hover-bg" : "active:surface-tint"],
            )}
          >
            {option.icon && (
              <span className="flex shrink-0 items-center [&_svg]:size-3.5">
                {option.icon}
              </span>
            )}
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
