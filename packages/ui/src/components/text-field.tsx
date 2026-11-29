import * as React from "react";

import { cn } from "../lib/cn.js";

export interface TextFieldProps extends Omit<React.ComponentProps<"input">, "size"> {
  /** Text that sits on the top edge of the field. */
  label: React.ReactNode;
  /**
   * Message shown directly under the field.
   * A message also draws the red border and marks the field invalid.
   */
  error?: React.ReactNode;
  size?: "default" | "xl";
}

function isInvalidFlag(value: React.AriaAttributes["aria-invalid"] | undefined): boolean {
  return value === true || value === "true";
}

/**
 * Single text field: label on the top border, optional required mark, and an error tight underneath.
 *
 * @param props - Label, error, required, size, and native input props.
 * @returns The labeled field.
 */
export function TextField({
  label,
  error,
  required = false,
  size = "default",
  id,
  className,
  disabled,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextFieldProps) {
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const invalid = Boolean(error) || isInvalidFlag(ariaInvalid);
  const describedBy = [ariaDescribedBy, error ? errorId : undefined].filter(Boolean).join(" ") || undefined;
  const labelRef = React.useRef<HTMLLabelElement>(null);
  const [labelGap, setLabelGap] = React.useState({ width: 0, rtl: false });

  React.useLayoutEffect(() => {
    const node = labelRef.current;
    if (!node) return;
    const measure = () => {
      const width = node.offsetWidth;
      const rtl = getComputedStyle(node).direction === "rtl";
      setLabelGap((current) => (current.width === width && current.rtl === rtl ? current : { width, rtl }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [label, required]);

  const borderMask =
    labelGap.width > 0
      ? `linear-gradient(to ${labelGap.rtl ? "left" : "right"}, #000 10px, transparent 10px, transparent ${labelGap.width + 14}px, #000 ${labelGap.width + 14}px)`
      : undefined;

  return (
    <div
      className={cn("w-full min-w-0 pt-2", className)}
      data-slot="text-field"
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
    >
      <div className={cn("relative", disabled && "pointer-events-none opacity-50")}>
        <input
          {...props}
          id={fieldId}
          data-slot="text-field-input"
          required={required}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground h-9 w-full min-w-0 rounded-xl border border-transparent bg-input px-3 text-base transition-colors outline-none",
            "hover:surface-tint",
            "focus-visible:ring-ring/50 focus-visible:ring-[4px] focus-visible:shadow-sm",
            "disabled:cursor-not-allowed",
            "md:text-sm",
            size === "xl" && "h-12",
            invalid && "bg-danger-light",
          )}
        />
        {invalid ? (
          <span
            aria-hidden="true"
            data-slot="text-field-border"
            className="pointer-events-none absolute inset-0 z-[1] rounded-xl border border-destructive"
            style={borderMask ? { maskImage: borderMask, WebkitMaskImage: borderMask } : undefined}
          />
        ) : null}
        <label
          ref={labelRef}
          htmlFor={fieldId}
          className={cn(
            "absolute start-3 top-0 z-10 flex w-fit max-w-[calc(100%-1.5rem)] -translate-y-1/2 items-center gap-0.5 text-xs leading-none",
            invalid ? "text-destructive" : "text-foreground",
          )}
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          ) : null}
        </label>
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          data-slot="text-field-error"
          className="text-destructive m-0 mt-0.5 ps-3 text-sm leading-snug"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
