import * as React from "react"

import { cn } from "../lib/cn.js"

type InputProps = Omit<React.ComponentProps<"input">, "size"> & {
  size?: "default" | "xl"
}

function Input({ className, type, size = "default", ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground h-9 w-full min-w-0 rounded-xl bg-input px-3 py-1 text-base transition-colors hover:surface-tint outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        size === "xl" && "h-12",
        "focus-visible:ring-ring/50 focus-visible:ring-[4px] focus-visible:shadow-sm",
        "aria-invalid:bg-danger-light aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input, type InputProps }
