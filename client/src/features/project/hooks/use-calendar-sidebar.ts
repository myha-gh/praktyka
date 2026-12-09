import { useState } from "react";

export function useCalendarSidebar() {
  const [tasksOpen, setTasksOpen] = useState(
    () => !window.matchMedia("(max-width: 900px)").matches,
  );

  function closeMobileTasks() {
    if (window.matchMedia("(max-width: 900px)").matches) setTasksOpen(false);
  }

  return { tasksOpen, setTasksOpen, closeMobileTasks };
}
