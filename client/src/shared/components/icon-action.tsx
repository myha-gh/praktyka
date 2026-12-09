import type { ComponentProps } from "react"
import { Button } from "@/shared/components/ui/button"
import ActionTooltip from "./action-tooltip"

export default function IconAction({ label, variant = "ghost", ...props }: ComponentProps<typeof Button> & { label: string }) {
  return (
    <ActionTooltip label={label}>
      <Button type="button" variant={variant} size="icon-sm" aria-label={label} {...props} />
    </ActionTooltip>
  )
}
