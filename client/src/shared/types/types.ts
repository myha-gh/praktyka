import type { RouterOutputs } from "@/shared/lib/server-api";

type TaskRecord = RouterOutputs["tasks"]["list"][number];
export type TaskStatus = TaskRecord["status"];
export type Task = Omit<TaskRecord, "createdAt" | "projectId" | "projectTitle"> & {
  createdAt?: string;
  projectId?: string;
  projectTitle?: string;
  date: string;
};
export type TaskDraft = {
  title: string;
  dueDate: string;
  note: string;
  status: TaskStatus;
};

export type Project = {
  id: string;
  title: string;
  color?: string;
  archived?: boolean;
};

export type GoogleProfile = { id: string; email: string; name: string };

export type Teacher = {
  id: string;
  name: string;
  notes: string;
  contacts: { email: string };
};

export type NoteContent = { title: string; body: string };
export type Note = NoteContent & { id: string; createdAt?: string };
export type NoteEntry = Note & {
  projectId?: string;
  sourceLabel?: string;
};

export type ProjectValues = { title: string; color: string };

export type SelectTask = (task: Task, trigger: HTMLButtonElement) => void;

export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end?: string;
  allDay?: boolean;
  description?: string;
  meetingLink?: string;
  className: string;
};

export type EventDraft = {
  date: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
};

export type PomodoroMode = "focus" | "break";
export type Durations = Record<PomodoroMode, number>;
export type Timer = { mode: PomodoroMode; remaining: number; deadline: number | null };

export type PnuGroup = {
  faculty: number;
  id: number;
  course: number;
  name: string;
};

export type PnuLesson = {
  date: string;
  number: number;
  start: string;
  end: string;
  subject: string;
  type?: string;
  teacher?: string;
  room?: string;
  link?: string;
};
