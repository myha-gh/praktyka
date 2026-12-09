import type { ComponentProps, ReactNode } from "react"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/shared/components/ui/sheet"

export default function TaskSheet({ open, onOpenChange, title, description, trigger, onCloseAutoFocus, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  trigger?: ReactNode
  onCloseAutoFocus?: ComponentProps<typeof SheetContent>["onCloseAutoFocus"]
  children: ReactNode
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {trigger}
      <SheetContent className="task-sheet w-[min(100%,640px)]! max-w-160! overflow-y-auto gap-6! px-6! py-7! max-[480px]:px-4! max-[480px]:py-6! max-[767px]:pb-[max(24px,env(safe-area-inset-bottom))]!" onCloseAutoFocus={onCloseAutoFocus}>
        <div className="grid gap-2 pr-7 [&_h2]:text-[22px] [&_h2]:wrap-anywhere">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </div>
        {children}
      </SheetContent>
    </Sheet>
  )
}
