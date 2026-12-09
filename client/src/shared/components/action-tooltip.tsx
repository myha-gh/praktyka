import type { ReactElement } from "react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/shared/components/ui/tooltip"

export default function ActionTooltip({ label, sideOffset = 8, children }: { label: string; sideOffset?: number; children: ReactElement }) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side="top" sideOffset={sideOffset}>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
