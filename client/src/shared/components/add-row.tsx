import type { ComponentProps } from "react"
import { Plus } from "lucide-react"

export default function AddRow({ children, className = "", ...props }: ComponentProps<"button">) {
  return (
    <button type="button" className={`flex items-center gap-2.5 w-full min-h-11.5 px-2.5 py-3 text-muted-foreground text-left cursor-pointer [&_svg]:flex-none hover:text-foreground hover:bg-sidebar-accent focus-visible:text-foreground focus-visible:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2 ${className}`} {...props}>
      <Plus size={16} aria-hidden="true" />
      <span>{children}</span>
    </button>
  )
}
