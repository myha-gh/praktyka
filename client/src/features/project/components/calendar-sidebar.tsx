import type { ComponentProps } from "react";
import { PanelRightClose, PanelRightOpen } from "lucide-react";
import IconAction from "@/shared/components/icon-action";
import { cn } from "@/shared/lib/utils";
import CalendarTasks from "./calendar-tasks";

export default function CalendarSidebar({
  open,
  onOpenChange,
  ...taskProps
}: ComponentProps<typeof CalendarTasks> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <div
      className={cn(
        "relative min-h-0 min-w-0 border-l border-border bg-background",
        open
          ? "max-[900px]:absolute max-[900px]:inset-y-0 max-[900px]:right-0 max-[900px]:z-10 max-[900px]:w-[min(320px,88%)] max-[900px]:shadow-[-12px_0_30px_#0004]"
          : "max-[900px]:w-11",
      )}
    >
      <IconAction
        label={open ? "Згорнути завдання" : "Показати завдання"}
        className={cn(
          "absolute top-3 z-1",
          open ? "right-3" : "right-1.5",
          "max-[767px]:right-0",
        )}
        aria-expanded={open}
        aria-controls="calendar-task-panel"
        onClick={() => onOpenChange(!open)}
      >
        {open ? (
          <PanelRightClose aria-hidden="true" />
        ) : (
          <PanelRightOpen aria-hidden="true" />
        )}
      </IconAction>
      <div
        id="calendar-task-panel"
        hidden={!open}
        className="h-full min-h-0 data-block-drop-ready:outline data-block-drop-ready:outline-dashed data-block-drop-ready:outline-ring data-block-drop-ready:-outline-offset-4 data-block-drop-over:bg-[color-mix(in_srgb,var(--ring)_12%,var(--background))] data-block-drop-over:outline-2 data-block-drop-over:outline-solid data-block-drop-over:outline-ring data-block-drop-over:-outline-offset-4"
      >
        {open && <CalendarTasks {...taskProps} />}
      </div>
    </div>
  );
}
