import { useMemo } from "react";
import { useProjects } from "@/features/project/hooks/use-projects";
import { useTasks, useTaskActions } from "../hooks/use-tasks";
import TaskKanban from "./task-kanban";

import type { Task, TaskStatus } from "@/shared/types/types";

export default function ProjectsKanban() {
  const { data: projects = [] } = useProjects();
  const { data: allTasks = [] } = useTasks();
  const actions = useTaskActions();
  const tasks = useMemo(
    () => allTasks.filter((task) => projects.some((project) => project.id === task.projectId && !project.archived)),
    [allTasks, projects],
  );

  function moveTask(task: Task, status: TaskStatus) {
    if (task.projectId) void actions.update({ id: task.id, projectId: task.projectId, changes: { status } }).catch(() => {});
  }

  return <TaskKanban tasks={tasks} onMove={moveTask} />;
}
