import { useMemo, useRef, useState } from "react";
import { useUnsavedGuard } from "@/shared/hooks/use-unsaved-guard";
import { sortByCreatedAt } from "@/shared/lib/creation-order";
import type { Task } from "@/shared/types/types";

export function useTaskSelection(unsorted: Task[]) {
  const tasks = useMemo(() => sortByCreatedAt(unsorted), [unsorted]);
  const [selectedTask, setSelected] = useState<Task | null>(null);
  const selected = (selectedTask && tasks.find((task) => task.id === selectedTask.id)) ?? null;
  const dialog = useUnsavedGuard();
  const taskTrigger = useRef<HTMLButtonElement>(null);

  function openEditor(task: Task, trigger: HTMLButtonElement) {
    setSelected(task);
    taskTrigger.current = trigger;
    dialog.changeOpen(true);
  }

  return { tasks, selected, taskTrigger, openEditor, ...dialog };
}
