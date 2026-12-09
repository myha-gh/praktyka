import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

export default function H1({ className, ...props }: ComponentProps<"h1">) {
  return (
    <h1
      className={cn(
        "page-title mb-5 text-[clamp(28px,3vw,36px)] leading-[1.2] tracking-[-0.035em] font-[650] wrap-anywhere has-[+.page-back]:mb-2",
        className,
      )}
      {...props}
    />
  );
}
