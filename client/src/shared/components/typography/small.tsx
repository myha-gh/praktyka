import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

export default function Small({ className, ...props }: ComponentProps<"small">) {
  return <small className={cn("text-[12px] text-muted-foreground", className)} {...props} />;
}
