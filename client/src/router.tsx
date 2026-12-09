import NotFoundPage from "@/pages/not-found-page";
import P from "@/shared/components/typography/p";
import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  lazyRouteComponent,
} from "@tanstack/react-router";
import NotesTeacherPage from "@/pages/notes-teachers-page";
import NotePage from "@/pages/note-page";
import { CalendarDays, Folder, StickyNote, Timer } from "lucide-react";
import Layout from "./layout";

export const pages = [
  { name: "projects", label: "Проекти", icon: Folder },
  { name: "calendar", label: "Календар", icon: CalendarDays },
  { name: "notes", label: "Нотатки й викладачі", icon: StickyNote },
  { name: "pomodoro", label: "Pomodoro", icon: Timer },
] as const;

export type PageName = (typeof pages)[number]["name"];

const rootRoute = createRootRoute({
  component: Layout,
  notFoundComponent: NotFoundPage,
});

type ProjectsSearch = { view?: "list" | "kanban" };

function projectsSearch(search: Record<string, unknown>): ProjectsSearch {
  return search.view === "list" || search.view === "kanban"
    ? { view: search.view }
    : {};
}

const projectsPage = lazyRouteComponent(
  () => import("@/features/project/views/projects"),
);

const routeTree = rootRoute.addChildren([
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    validateSearch: projectsSearch,
    component: projectsPage,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/projects",
    validateSearch: projectsSearch,
    component: projectsPage,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/projects/$projectId",
    validateSearch: (
      search: Record<string, unknown>,
    ): { import?: "classroom" } =>
      search.import === "classroom" ? { import: "classroom" } : {},
    component: lazyRouteComponent(() => import("@/pages/project-page")),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/teachers",
    beforeLoad: () => {
      throw redirect({ to: "/notes", replace: true });
    },
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/calendar",
    component: lazyRouteComponent(() => import("@/pages/calendar-page")),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/pomodoro",
    component: lazyRouteComponent(
      () => import("@/features/pomodoro/views/pomodoro"),
    ),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/settings",
    component: lazyRouteComponent(
      () => import("@/features/settings/views/settings"),
    ),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/notes",
    component: NotesTeacherPage,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/notes/$noteId",
    component: NotePage,
  }),
]);

export const router = createRouter({
  routeTree,
  defaultPendingComponent: () => <P role="status">Завантаження…</P>,
  defaultPendingMinMs: 0,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
