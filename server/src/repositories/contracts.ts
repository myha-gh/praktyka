export type Teacher = {
  id: string;
  fullName: string;
  notes: string;
  email: string | null;
};

export interface TeacherRepository {
  list(): Promise<Teacher[]>;
  save(teacher: Teacher): Promise<Teacher | undefined>;
  delete(id: string): Promise<boolean>;
}

export type User = {
  id: string;
  googleSubject: string;
  email: string;
  displayName: string;
  groupFaculty: number | null;
  groupId: number | null;
  groupCourse: number | null;
  groupName: string | null;
};
export type Group = {
  faculty: number;
  id: number;
  course: number;
  name: string;
};
export interface AccountRepository {
  upsertUser(
    user: Pick<User, "id" | "googleSubject" | "email" | "displayName">,
  ): Promise<User>;
  findSessionUser(hash: Buffer, now: Date): Promise<User | null>;
  createSession(session: {
    tokenHash: Buffer;
    userId: string;
    expiresAt: Date;
  }): Promise<void>;
  deleteSession(hash: Buffer): Promise<void>;
  setGroup(userId: string, group: Group): Promise<void>;
}

export type ProjectInput = {
  id: string;
  title: string;
  color?: string;
  archived?: boolean;
};
export type Project = {
  id: string;
  title: string;
  color: string | undefined;
  archived: boolean;
};
export interface ProjectRepository {
  list(): Promise<Project[]>;
  save(project: ProjectInput): Promise<{ id: string }>;
  delete(id: string): Promise<void>;
}

export type TaskChanges = {
  title: string;
  note: string;
  status: "todo" | "inProgress" | "done";
  due: string;
};
export type TaskInput = Pick<TaskChanges, "title" | "status"> &
  Partial<Pick<TaskChanges, "note" | "due">> & { id: string };
export type Task = {
  id: string;
  projectId: string;
  projectTitle: string;
  title: string;
  note: string;
  status: TaskChanges["status"];
  due: string | undefined;
  createdAt: string;
};
export interface TaskRepository {
  list(): Promise<Task[]>;
  createMany(projectId: string, tasks: TaskInput[]): Promise<void>;
  update(
    id: string,
    projectId: string,
    changes: Partial<TaskChanges>,
  ): Promise<{ id: string }>;
  delete(id: string, projectId: string): Promise<void>;
}

export type NoteInput = {
  id: string;
  projectId?: string;
  title: string;
  body: string;
};
export type Note = Omit<NoteInput, "projectId"> & {
  projectId: string | undefined;
  createdAt: string;
};
export interface NoteRepository {
  list(): Promise<Note[]>;
  get(id: string): Promise<Note>;
  save(note: NoteInput): Promise<Note>;
  delete(id: string): Promise<void>;
}

export type CalendarInput = {
  id: string;
  title: string;
  start: string;
  end?: string;
  allDay?: boolean;
  description?: string;
  meetingLink?: string;
  className: string;
  timeOverride?: boolean;
  task?: { projectId: string; taskId: string };
};
export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string | undefined;
  allDay: boolean;
  description: string | undefined;
  meetingLink: string | undefined;
  className: string;
  timeOverride: boolean;
  task: { projectId: string; taskId: string } | undefined;
};
export interface CalendarRepository {
  list(): Promise<CalendarEvent[]>;
  save(event: CalendarInput): Promise<CalendarEvent>;
  delete(id: string): Promise<void>;
}

export type Preferences = {
  hiddenSubjects: string[];
  minutes: { focus: number; break: number };
};
export interface PreferencesRepository {
  get(): Promise<Preferences>;
  patch(changes: Partial<Preferences>): Promise<void>;
}

export type WorkspaceRepositories = {
  projects: ProjectRepository;
  tasks: TaskRepository;
  notes: NoteRepository;
  calendar: CalendarRepository;
  preferences: PreferencesRepository;
  teachers: TeacherRepository;
};
export interface Repositories {
  accounts: AccountRepository;
  forOwner(ownerId: string): WorkspaceRepositories;
}
