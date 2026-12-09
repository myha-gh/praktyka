import { Circle, CircleCheck, CircleDashed } from "lucide-react";
import type { TaskStatus } from "@/shared/types/types";

export const statuses = {
  todo: { label: "До виконання", icon: CircleDashed, color: "var(--muted-foreground)" },
  inProgress: { label: "У роботі", icon: Circle, color: "#e1b36c" },
  done: { label: "Готово", icon: CircleCheck, color: "#67ceaa" },
} satisfies Record<TaskStatus, unknown>;

export const statusOptions = (["todo", "inProgress", "done"] as const)
  .map(value => ({ value, ...statuses[value] }));

export function isStatus(status: unknown): status is TaskStatus {
  return status === "todo" || status === "inProgress" || status === "done";
}
