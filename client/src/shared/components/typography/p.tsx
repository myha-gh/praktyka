import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

export default function P({
  variant = "default",
  className,
  ...props
}: ComponentProps<"p"> & { variant?: "default" | "muted" | "error" }) {
  return (
    <p
      className={cn(
        variant === "muted" && "muted text-muted-foreground",
        variant === "error" && "form-error text-[#ff9c9c]",
        className,
      )}
      {...props}
    />
  );
}
