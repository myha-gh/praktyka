import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

export default function H2({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("font-semibold", className)} {...props} />;
}
