import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

export default function H3({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn(className)} {...props} />;
}
