import P from "@/shared/components/typography/p";
import { useEffect, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import IconAction from "@/shared/components/icon-action";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import type { Project } from "@/shared/types/types";
import type { ClassroomItem, CourseItems } from "../lib/classroom-types";
import {
  classroomErrorMessage,
  fetchCourseItems,
  fetchCourses,
  isUnauthorized,
} from "@/features/project/lib/classroom-api";
import {
  forgetClassroomToken,
  classroomToken,
  hasClassroomToken,
  ReconnectNeeded,
} from "@/features/project/lib/classroom-token";
import { useClassroomImport } from "../hooks/use-classroom-import";
import { useSession } from "@/shared/contexts/workspace-context";
import AssignmentPicker from "./assignment-picker";

function ImportForm({
  project,
  onDone,
}: {
  project: Project;
  onDone: () => void;
}) {
  const { profile } = useSession();
  const classroom = useClassroomImport();
  const [courses, setCourses] = useState<CourseItems[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load(interactive: boolean) {
    setError("");
    setBusy(true);
    try {
      const token = await classroomToken({
        interactive,
        email: profile?.email,
      });
      const list = await fetchCourses(token);
      const loaded = await Promise.all(
        list.map(async (course) => ({
          course,
          items: await fetchCourseItems(token, course),
        })),
      );
      setCourses(loaded);
    } catch (error) {
      if (isUnauthorized(error)) forgetClassroomToken();
      if (interactive || !(error instanceof ReconnectNeeded)) {
        setError(
          error instanceof ReconnectNeeded
            ? error.message
            : classroomErrorMessage(error),
        );
      }
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (hasClassroomToken()) void load(false);
  }, []);

  async function importItems(items: ClassroomItem[]) {
    setBusy(true);
    try { await classroom.mutateAsync({ projectId: project.id, items }); onDone(); }
    catch (error) { setError(error instanceof Error ? error.message : "Не вдалося зберегти копії завдань."); }
    finally { setBusy(false); }
  }

  return (
    <div className="classroom-import flex flex-col min-h-0 [&>.form-error]:flex-none [&>.form-error]:px-6 [&>.form-error]:py-3 [&>.form-error]:text-[13px]">
      {!courses && !busy && (
        <div className="classroom-import-state flex flex-col items-center justify-center gap-3 px-6 pt-5 pb-8 text-muted-foreground text-center">
          <P>Підключіть Google, щоб побачити свої курси та завдання.</P>
          <Button
            type="button"
            variant="outline"
            onClick={() => void load(true)}
          >
            Підключити Google Classroom
          </Button>
        </div>
      )}
      {busy && (
        <P className="classroom-import-state flex flex-col items-center justify-center gap-3 px-6 pt-5 pb-8 text-muted-foreground text-center" role="status">
          <LoaderCircle
            className="classroom-import-spinner animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Завантажуємо курси та завдання…
        </P>
      )}
      {courses &&
        (courses.length ? (
          <fieldset disabled={busy || classroom.isPending} className="contents"><AssignmentPicker courses={courses} onImport={importItems} /></fieldset>
        ) : (
          <P variant="muted" className="classroom-import-state flex flex-col items-center justify-center gap-3 px-6 pt-5 pb-8 text-muted-foreground text-center">
            У цьому Google-акаунті немає активних курсів.
          </P>
        ))}
      {error && (
        <P role="alert" variant="error">
          {error}
        </P>
      )}
    </div>
  );
}

export default function ClassroomImport({
  project,
  initialOpen = false,
  onOpened,
}: {
  project: Project;
  initialOpen?: boolean;
  onOpened?: () => void;
}) {
  const [open, setOpen] = useState(initialOpen);

  useEffect(() => {
    if (initialOpen) onOpened?.();
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <IconAction label="Імпорт із Classroom">
          <Download />
        </IconAction>
      </DialogTrigger>
      <DialogContent className="classroom-import-dialog flex! flex-col gap-0! w-[min(560px,calc(100%-2rem))] max-w-140! max-h-[min(680px,calc(100dvh-2rem))] p-0! overflow-hidden! border-border rounded-xl! max-[767px]:max-h-[min(680px,calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-24px))]">
        <div className="classroom-import-heading flex-none pt-5.5 pr-12 pb-4.5 pl-6 max-[480px]:pt-5 max-[480px]:pr-10 max-[480px]:pb-4 max-[480px]:pl-4 max-[480px]:[&_[data-slot=dialog-title]]:text-base">
          <DialogTitle>Імпорт із Classroom</DialogTitle>
          <DialogDescription className="sr-only">
            Виберіть завдання для імпорту до проекту «{project.title}». Кожен
            імпорт створює нові копії.
          </DialogDescription>
        </div>
        {open && <ImportForm project={project} onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}
