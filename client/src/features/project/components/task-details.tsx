import P from "@/shared/components/typography/p";
import type { Task } from "@/shared/types/types";

export default function TaskDetails({ task, showDetails = true }: { task: Task; showDetails?: boolean }) {
  return showDetails && task.note ? <P className="whitespace-pre-wrap wrap-anywhere">{task.note}</P> : null;
}
